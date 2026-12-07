-- Esquema inicial de SilverWebs (Cloudflare D1 / SQLite).
-- Booleanos como INTEGER 0/1; listas y objetos como texto JSON (columnas *_json);
-- fechas como texto ISO 8601 en UTC.

CREATE TABLE IF NOT EXISTS projects (
  id               TEXT PRIMARY KEY,
  slug             TEXT NOT NULL UNIQUE,
  title            TEXT NOT NULL,
  description      TEXT NOT NULL DEFAULT '',
  url              TEXT,
  image_url        TEXT,
  project_type     TEXT NOT NULL DEFAULT '',
  status_badge     TEXT NOT NULL DEFAULT 'Proyecto en vivo',
  niches_json      TEXT NOT NULL DEFAULT '[]',
  stack_json       TEXT NOT NULL DEFAULT '[]',
  tags_json        TEXT NOT NULL DEFAULT '[]',
  featured_on_home INTEGER NOT NULL DEFAULT 1,
  sort_order       INTEGER NOT NULL DEFAULT 0,
  is_active        INTEGER NOT NULL DEFAULT 1,
  created_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now')),
  updated_at       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_projects_active_order ON projects (is_active, sort_order);
CREATE INDEX IF NOT EXISTS idx_projects_home ON projects (is_active, featured_on_home, sort_order);

CREATE TABLE IF NOT EXISTS packages (
  id                    TEXT PRIMARY KEY,
  slug                  TEXT NOT NULL UNIQUE,
  tier                  INTEGER NOT NULL,
  name                  TEXT NOT NULL,
  category              TEXT NOT NULL CHECK (category IN ('arranque', 'pymes', 'plataformas')),
  tagline               TEXT NOT NULL DEFAULT '',
  price                 INTEGER NOT NULL,
  -- "+" cuando el precio es un mínimo.
  price_suffix          TEXT NOT NULL DEFAULT '',
  -- Precio de la propuesta UI/UX; NULL = incluida en el paquete.
  design_price          INTEGER,
  delivery_summary      TEXT NOT NULL DEFAULT '',
  -- {"launch"?: string, "full": string}
  phased_delivery_json  TEXT NOT NULL DEFAULT '{}',
  -- {"depositRate": number, "termMonths": number[] | null, "fixedTermLabel"?: string}
  financing_json        TEXT NOT NULL DEFAULT '{}',
  features_json         TEXT NOT NULL DEFAULT '[]',
  included_modules_json TEXT NOT NULL DEFAULT '[]',
  limit_note            TEXT NOT NULL DEFAULT '',
  featured_on_home      INTEGER NOT NULL DEFAULT 0,
  popular               INTEGER NOT NULL DEFAULT 0,
  sort_order            INTEGER NOT NULL DEFAULT 0,
  is_active             INTEGER NOT NULL DEFAULT 1,
  updated_at            TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_packages_active_order ON packages (is_active, sort_order);
CREATE INDEX IF NOT EXISTS idx_packages_home ON packages (is_active, featured_on_home, sort_order);

CREATE TABLE IF NOT EXISTS quote_modules (
  id                  TEXT PRIMARY KEY,
  name                TEXT NOT NULL,
  description         TEXT NOT NULL DEFAULT '',
  category            TEXT NOT NULL DEFAULT '',
  -- {"<slug de paquete>": {"kind": "price", "amount": n, "note"?: s} | {"kind": "locked", "upgradeTo": slug} | ...}
  prices_by_tier_json TEXT NOT NULL DEFAULT '{}',
  sort_order          INTEGER NOT NULL DEFAULT 0,
  is_active           INTEGER NOT NULL DEFAULT 1,
  updated_at          TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_quote_modules_active_order ON quote_modules (is_active, sort_order);

CREATE TABLE IF NOT EXISTS leads (
  id              TEXT PRIMARY KEY,
  type            TEXT NOT NULL CHECK (type IN ('contact', 'quote')),
  name            TEXT NOT NULL,
  email           TEXT NOT NULL,
  phone           TEXT,
  package_slug    TEXT,
  estimated_total INTEGER,
  -- Datos completos del envío (mensaje, negocio, opciones de la cotización, desglose).
  payload_json    TEXT NOT NULL DEFAULT '{}',
  status          TEXT NOT NULL DEFAULT 'nuevo',
  notes           TEXT NOT NULL DEFAULT '',
  created_at      TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%fZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_leads_created ON leads (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_status_created ON leads (status, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_type_created ON leads (type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_leads_email ON leads (email);
