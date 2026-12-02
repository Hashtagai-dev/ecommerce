-- PostgreSQL 15+, money in minor units.
CREATE TABLE products (
  id           uuid PRIMARY KEY,
  handle       text NOT NULL UNIQUE,
  title        text NOT NULL,
  description  text NOT NULL DEFAULT '',
  status       text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'active', 'archived')),
  search       tsvector GENERATED ALWAYS AS (to_tsvector('simple', title || ' ' || description)) STORED,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX products_search_idx ON products USING gin (search);

CREATE TABLE variants (
  id               uuid PRIMARY KEY,
  product_id       uuid NOT NULL REFERENCES products(id),
  sku              text NOT NULL UNIQUE,
  options          jsonb NOT NULL DEFAULT '{}',    -- {"size":"M","colour":"black"}
  track_inventory  boolean NOT NULL DEFAULT true,
  allow_backorder  boolean NOT NULL DEFAULT false
);

CREATE TABLE prices (
  variant_id  uuid NOT NULL REFERENCES variants(id),
  currency    char(3) NOT NULL,
  amount      bigint NOT NULL CHECK (amount >= 0),
  PRIMARY KEY (variant_id, currency)
);

CREATE TABLE inventory_levels (
  variant_id   uuid NOT NULL REFERENCES variants(id),
  location_id  uuid NOT NULL,
  on_hand      int NOT NULL CHECK (on_hand >= 0),
  reserved     int NOT NULL DEFAULT 0 CHECK (reserved >= 0),
  PRIMARY KEY (variant_id, location_id),
  CHECK (reserved <= on_hand)
);

CREATE TABLE orders (
  id                  uuid PRIMARY KEY,
  number              bigserial UNIQUE,
  customer_id         uuid,
  email               text NOT NULL,
  status              text NOT NULL,   -- pending_payment, paid, fulfilled, completed, canceled, expired
  payment_status      text NOT NULL,   -- pending, authorized, captured, partially_refunded, refunded, failed
  fulfillment_status  text NOT NULL,   -- unfulfilled, partial, fulfilled, returned
  currency            char(3) NOT NULL,
  subtotal            bigint NOT NULL,
  discount_total      bigint NOT NULL,
  shipping_total      bigint NOT NULL,
  tax_total           bigint NOT NULL,
  total               bigint NOT NULL,
  shipping_address    jsonb NOT NULL,
  billing_address     jsonb NOT NULL,
  checkout_key        text NOT NULL UNIQUE,  -- idempotency of order creation
  placed_at           timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE order_lines (
  id          uuid PRIMARY KEY,
  order_id    uuid NOT NULL REFERENCES orders(id),
  variant_id  uuid REFERENCES variants(id),
  sku         text NOT NULL,
  title       text NOT NULL,
  unit_price  bigint NOT NULL,
  quantity    int NOT NULL CHECK (quantity > 0),
  discount    bigint NOT NULL DEFAULT 0,
  tax_rate    numeric(6,4) NOT NULL,
  tax         bigint NOT NULL,
  total       bigint NOT NULL
);

CREATE TABLE reservations (
  id           uuid PRIMARY KEY,
  order_id     uuid NOT NULL REFERENCES orders(id),
  variant_id   uuid NOT NULL,
  location_id  uuid NOT NULL,
  quantity     int NOT NULL CHECK (quantity > 0),
  status       text NOT NULL DEFAULT 'active',   -- active, committed, released
  expires_at   timestamptz NOT NULL
);
CREATE INDEX reservations_expiry_idx ON reservations (expires_at) WHERE status = 'active';

CREATE TABLE payments (
  id            uuid PRIMARY KEY,
  order_id      uuid NOT NULL REFERENCES orders(id),
  provider      text NOT NULL,
  provider_ref  text NOT NULL UNIQUE,
  amount        bigint NOT NULL,
  status        text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE webhook_events (
  provider_event_id  text PRIMARY KEY,
  payload            jsonb NOT NULL,
  processed_at       timestamptz
);
