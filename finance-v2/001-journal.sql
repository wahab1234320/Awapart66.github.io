BEGIN;
CREATE TABLE IF NOT EXISTS aw_sf_journal (
 id text PRIMARY KEY,
 source_key text NOT NULL UNIQUE,
 actor text NOT NULL,
 reason text NOT NULL,
 posted_at timestamptz NOT NULL DEFAULT now(),
 reversal_of text UNIQUE REFERENCES aw_sf_journal(id),
 CHECK (id <> reversal_of),
 lines jsonb NOT NULL CHECK (jsonb_typeof(lines)='array')
);
CREATE OR REPLACE FUNCTION aw_sf_validate_journal() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE d numeric; c numeric;
BEGIN
 IF TG_OP <> 'INSERT' THEN RAISE EXCEPTION 'Journal is append only'; END IF;
 IF jsonb_array_length(NEW.lines)<2 THEN RAISE EXCEPTION 'Journal requires two lines'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_to_recordset(NEW.lines) AS x(account text,debit numeric,credit numeric)
 WHERE account IS NULL OR account='' OR debit IS NULL OR credit IS NULL OR debit<0 OR credit<0 OR trunc(debit)<>debit OR trunc(credit)<>credit OR (debit=0)=(credit=0)) THEN RAISE EXCEPTION 'Invalid journal line'; END IF;
 SELECT sum(debit),sum(credit) INTO d,c FROM jsonb_to_recordset(NEW.lines) AS x(account text,debit numeric,credit numeric);
 IF d<>c OR d<=0 THEN RAISE EXCEPTION 'Unbalanced journal'; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS aw_sf_guard ON aw_sf_journal;
CREATE TRIGGER aw_sf_guard BEFORE INSERT OR UPDATE OR DELETE ON aw_sf_journal FOR EACH ROW EXECUTE FUNCTION aw_sf_validate_journal();
COMMIT;
