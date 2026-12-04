-- Retention, as the owner settled it on 4 December 2026.
--
-- Two rules change from 20261112090000_retention.sql:
--
--   * a car we bought is DELETED after 6 years, not anonymised: the
--     lead, its offers, enrichments, history checks, costs and
--     conversations go, and so does its vehicle row unless another lead
--     still points at it;
--   * every transcript, text as well as voice, is cleared after 90 days.
--
-- Unchanged: an enquiry that never became a purchase loses its personal
-- details 12 months after its last activity, keeping the car, the offer,
-- the date and the postcode area (the letters only, "SW" from
-- "SW1A 1AA"). "A car we bought" is status collected, listed, shipped
-- or sold — the owner's "purchased or completed".
--
-- **Files before rows.** Postgres cannot delete a photo from Vercel
-- Blob, so the function hands the URLs back and lib/retention.ts deletes
-- each file and then its row. A bought car is deleted only once it has
-- no photo rows left, so a file is never left in storage with nothing
-- pointing at it: its photos go on one run and the record on the next.
--
-- The parameter is renamed (voice_days → transcript_days), which
-- `create or replace` cannot do, hence the drop.

drop function if exists retention_apply(boolean, integer, integer, integer, timestamptz);

create function retention_apply(
  dry_run         boolean,
  unsold_months   integer,
  sold_years      integer,
  transcript_days integer,
  run_at          timestamptz default now()
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  unsold_cutoff     timestamptz := run_at - make_interval(months => unsold_months);
  sold_cutoff       timestamptz := run_at - make_interval(years => sold_years);
  transcript_cutoff timestamptz := run_at - make_interval(days => transcript_days);
  bought            text[] := array['collected', 'listed', 'shipped', 'sold'];
  unsold_ids        uuid[];
  sold_ids          uuid[];
  sold_ready        uuid[];
  sold_vehicles     uuid[];
  photo_urls        text[];
  transcript_count  integer;
  summary           jsonb;
begin
  -- Last activity, not first contact: a lead someone was still working
  -- last month is not a year old. Capped per run so one call cannot run
  -- past the function's time limit; the next run picks up the rest.
  select coalesce(array_agg(id), '{}') into unsold_ids from (
    select id from leads
    where redacted_at is null
      and status::text <> all (bought)
      and greatest(created_at, updated_at) < unsold_cutoff
    order by created_at
    limit 500
  ) t;

  -- A bought car is selected here and nowhere else, against the 6-year
  -- cutoff alone, so nothing can reach it before its time.
  select coalesce(array_agg(id), '{}') into sold_ids from (
    select id from leads
    where status::text = any (bought)
      and greatest(
            created_at,
            updated_at,
            coalesce(sold_on::timestamptz, created_at)
          ) < sold_cutoff
    order by created_at
    limit 500
  ) t;

  select coalesce(array_agg(id), '{}') into sold_ready
  from leads l
  where l.id = any (sold_ids)
    and not exists (select 1 from photos p where p.lead_id = l.id);

  select coalesce(array_agg(blob_url), '{}') into photo_urls
  from photos where lead_id = any (unsold_ids || sold_ids);

  select count(*) into transcript_count from conversations
  where started_at < transcript_cutoff
    and (transcript is not null or voice_transcript is not null);

  if not dry_run then
    -- Unsold: keep the car and the offer, lose the person.
    update leads set
      name                     = null,
      phone                    = null,
      email                    = null,
      postcode                 = nullif(substring(upper(coalesce(postcode, '')) from '^[A-Z]{1,2}'), ''),
      contact_window           = null,
      preferred_contact_method = null,
      reason_for_sale          = null,
      others_approached        = null,
      fair_price_in_mind       = null,
      notes                    = null,
      marketing_consent        = false,
      consent_at               = null,
      reg                      = 'REDACTED',
      redacted_at              = run_at
    where id = any (unsold_ids);

    -- The registration identifies the keeper, so it goes from the shared
    -- vehicle row too — unless a lead that is still live points at it.
    update vehicles v set
      reg      = 'REDACTED-' || left(v.id::text, 8),
      raw_dvla = null
    where v.id in (select vehicle_id from leads where id = any (unsold_ids) and vehicle_id is not null)
      and not exists (
        select 1 from leads l
        where l.vehicle_id = v.id and l.redacted_at is null
      );

    update offers set notes = null where lead_id = any (unsold_ids);

    update conversations set
      transcript       = null,
      voice_transcript = null,
      structured_notes = null
    where lead_id = any (unsold_ids);

    -- Staff notes can name the seller; the fact a note existed and who
    -- wrote it stays, the words go.
    update audit_log set after = jsonb_build_object('body', '[removed by retention]')
    where lead_id = any (unsold_ids) and action = 'lead.note';

    update audit_log set after = after - 'note'
    where lead_id = any (unsold_ids) and after ? 'note';

    -- Both kinds: blocked replies can quote the seller.
    update agent_blocks set
      original = '[removed by retention]',
      matched  = null
    where lead_id = any (unsold_ids || sold_ready);

    -- Bought, past six years, photos already gone: delete the record.
    -- offers, enrichments, provenance_checks, car_costs and
    -- conversations cascade. audit_log and agent_blocks only set their
    -- lead_id to null, so the lead's audit rows are deleted here rather
    -- than left holding its figures and notes with nothing to say whose.
    select coalesce(array_agg(distinct vehicle_id), '{}') into sold_vehicles
    from leads where id = any (sold_ready) and vehicle_id is not null;

    delete from audit_log where lead_id = any (sold_ready);
    delete from leads where id = any (sold_ready);

    delete from vehicles v
    where v.id = any (sold_vehicles)
      and not exists (select 1 from leads l where l.vehicle_id = v.id);

    -- Every transcript over 90 days old, voice or text.
    update conversations set
      transcript       = null,
      voice_transcript = null
    where started_at < transcript_cutoff;
  end if;

  summary := jsonb_build_object(
    'dry_run', dry_run,
    'run_at', run_at,
    'cutoffs', jsonb_build_object(
      'unsold', unsold_cutoff,
      'sold', sold_cutoff,
      'transcripts', transcript_cutoff
    ),
    'unsold_leads', coalesce(array_length(unsold_ids, 1), 0),
    'sold_leads', coalesce(array_length(sold_ids, 1), 0),
    'sold_leads_deleted', case when dry_run then 0 else coalesce(array_length(sold_ready, 1), 0) end,
    'sold_leads_awaiting_photos',
      coalesce(array_length(sold_ids, 1), 0) - coalesce(array_length(sold_ready, 1), 0),
    'transcripts', transcript_count,
    'photos', coalesce(array_length(photo_urls, 1), 0)
  );

  -- One row per run, dry or not, so "did it run, and what did it find"
  -- is answerable from the table without the function's logs.
  insert into audit_log (actor, lead_id, action, after)
  values ('retention-job', null, 'retention.run', summary);

  return summary || jsonb_build_object('photo_urls', to_jsonb(photo_urls));
end;
$$;

revoke all on function retention_apply(boolean, integer, integer, integer, timestamptz) from public;
revoke all on function retention_apply(boolean, integer, integer, integer, timestamptz) from anon;
revoke all on function retention_apply(boolean, integer, integer, integer, timestamptz) from authenticated;
grant execute on function retention_apply(boolean, integer, integer, integer, timestamptz) to service_role;
