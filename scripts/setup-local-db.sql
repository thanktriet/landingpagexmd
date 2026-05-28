DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'landing_page_xmd') THEN
    CREATE ROLE landing_page_xmd LOGIN PASSWORD 'tCHxDb4xcG3kAtwS';
  END IF;
END
$$;

SELECT 'CREATE DATABASE landing_page_xmd OWNER landing_page_xmd'
WHERE NOT EXISTS (SELECT 1 FROM pg_database WHERE datname = 'landing_page_xmd')
\gexec

\c landing_page_xmd

ALTER SCHEMA public OWNER TO landing_page_xmd;
GRANT ALL ON SCHEMA public TO landing_page_xmd;
