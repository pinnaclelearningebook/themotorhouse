-- Retention: the periods Alex set on 12 November 2026, enforced in the
-- database so one transaction decides and applies them.
--
--   * cars we bought (collected, listed, shipped, sold): 6 years, for HMRC
--   * enquiries that never became a purchase: personal details removed
--     after 12 months, keeping make, model, derivative, year, mileage,
--     condition, the offer, the date and the postcode area
--   * voice transcripts: 90 days
--
-- The periods are arguments, not constants, so config/retention.ts stays
-- the single source the privacy policy and the job both read.
--
-- A bought car is never touched before its 6 years are up, whatever else
-- happens to its row: the bought branch below is the only one that can
-- select it, and it compares against the 6-year cutoff alone.

alter table leads add column redacted_at timestamptz;

create or replace function retention_apply(
  dry_run       boolean,
  unsold_months integer,
  sold_years    integer,
  voice_days    integer,
  run_at        timestamptz default now()
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  unsold_cutoff timestamptz := run_at - make_interval(months => unsold_months);
  sold_cutoff   timestamptz := run_at - make_interval(years => sold_years);
  voice_cutoff  timestamptz := run_at - make_interval(days => voice_days);
  bought        text[] := array['collected', 'listed', 'shipped', 'sold'];
  unsold_ids    uuid[];
  sold_ids      uuid[];
  all_ids       uuid[];
  photo_urls    text[];
  voice_count   integer;
  summary       jsonb;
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

  select coalesce(array_agg(id), '{}') into sold_ids from (
    select id from leads
    where redacted_at is null
      and status::text = any (bought)
      and greatest(
            created_at,
            updated_at,
            coalesce(sold_on::timestamptz, created_at)
          ) < sold_cutoff
    order by created_at
    limit 500
  ) t;

  all_ids := unsold_ids || sold_ids;

  select coalesce(array_agg(blob_url), '{}') into photo_urls
  from photos where lead_id = any (all_ids);

  select count(*) into voice_count from conversations
  where mode = 'voice'
    and started_at < voice_cutoff
    and (transcript is not null or voice_transcript is not null)
    and not (lead_id = any (all_ids));

  if not dry_run then
    update leads set
      name                     = null,
      phone                    = null,
      email                    = null,
      -- Postcode area: the letters at the start, "SW" from "SW1A 1AA".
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
    where id = any (all_ids);

    -- The registration identifies the keeper, so it goes from the shared
    -- vehicle row too — unless a lead that is still live points at it.
    update vehicles v set
      reg      = 'REDACTED-' || left(v.id::text, 8),
      raw_dvla = null
    where v.id in (select vehicle_id from leads where id = any (all_ids) and vehicle_id is not null)
      and not exists (
        select 1 from leads l
        where l.vehicle_id = v.id and l.redacted_at is null
      );

    update offers set notes = null where lead_id = any (all_ids);

    update conversations set
      transcript       = null,
      voice_transcript = null,
      structured_notes = null
    where lead_id = any (all_ids);

    update agent_blocks set
      original = '[removed by retention]',
      matched  = null
    where lead_id = any (all_ids);

    -- Notes typed by staff can name the seller; the fact a note existed
    -- and who wrote it stays, the words go.
    update audit_log set after = jsonb_build_object('body', '[removed by retention]')
    where lead_id = any (all_ids) and action = 'lead.note';

    update audit_log set after = after - 'note'
    where lead_id = any (all_ids) and after ? 'note';

    update conversations set
      transcript       = null,
      voice_transcript = null
    where mode = 'voice' and started_at < voice_cutoff;
  end if;

  summary := jsonb_build_object(
    'dry_run', dry_run,
    'run_at', run_at,
    'cutoffs', jsonb_build_object(
      'unsold', unsold_cutoff,
      'sold', sold_cutoff,
      'voice', voice_cutoff
    ),
    'unsold_leads', coalesce(array_length(unsold_ids, 1), 0),
    'sold_leads', coalesce(array_length(sold_ids, 1), 0),
    'voice_transcripts', voice_count,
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
