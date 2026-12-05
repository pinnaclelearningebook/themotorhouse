-- Settings seed.
--
-- This file is deliberately short. CLAUDE.md section 11 names real
-- defaults for exactly two values: the export margin floor (£3,500) and
-- the domestic margin floor (£500). Those are seeded below.
--
-- Everything else the decision engine needs — shipping, marine
-- insurance, Cyprus clearance, Cyprus registration, Cyprus VAT handling,
-- recon default, CRA contingency, the days-to-sell table, target models,
-- SLA hours — is UNCONFIRMED and tracked in PENDING-INFO.md under
-- Phase C.
--
-- Those keys are NOT seeded with placeholder numbers. A decision engine
-- that computes a plausible margin from invented shipping costs is worse
-- than one that refuses to run: the first produces a number a person
-- might act on. Phase C must read these keys and fail loudly when they
-- are absent.
--
-- Money is stored in whole pounds, matching the integer columns on
-- enrichments and offers.

insert into settings (key, value, updated_by) values
  ('margin_floor_export',   '3500'::jsonb, 'seed'),
  ('margin_floor_domestic', '500'::jsonb,  'seed'),
  -- Not Alex's to decide: two hours is the promise the site already
  -- makes on every page, so the inbox marks a breach against it.
  ('sla_hours',             '2'::jsonb,    'seed'),

  -- The virtual employee (Phase D).
  --
  -- agent_enabled is false deliberately. She stays off in every
  -- environment until someone turns her on knowingly, because the failure
  -- mode of shipping her early is a seller being told something we cannot
  -- stand behind — and that is the one thing this brand is positioned
  -- against. Flipping it is a settings change, not a deploy.
  ('agent_enabled',         'false'::jsonb, 'seed'),
  ('agent_model',           '"claude-sonnet-5-5"'::jsonb, 'seed'),
  -- Cost ceilings. An endpoint reachable by anyone who loads /valuation is
  -- a standing bill, so the limits ship with it rather than after it.
  ('agent_max_turns',       '30'::jsonb,   'seed'),
  ('agent_max_output_tokens', '400'::jsonb, 'seed'),

  -- Which models the export channel will even consider. Recorded here
  -- on 19 October 2026 because it existed only in the production
  -- settings table, typed into /admin/settings and present in no file
  -- — so a new environment came up without it and the decision engine
  -- there would have matched nothing. Evoque and Velar added on
  -- 12 November 2026 on Alex's decision. The matcher is a substring
  -- match (lib/decision/score.ts), so "Range Rover" already caught both;
  -- naming them makes the intent explicit rather than incidental.
  -- `on conflict do nothing` means an existing environment keeps its
  -- own row: production and staging are changed through /admin/settings.
  ('target_models',
   '["Range Rover","Range Rover Sport","Range Rover Evoque","Range Rover Velar","Defender","Discovery Sport","Lexus","Mercedes GLE"]'::jsonb,
   'seed')
on conflict (key) do nothing;
