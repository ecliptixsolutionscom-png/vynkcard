create table if not exists applications (
  id bigint unsigned not null auto_increment,
  application_code varchar(32) not null,
  payload json not null,
  plan varchar(64) null,
  theme varchar(64) null,
  features json not null,
  status varchar(32) not null default 'submitted',
  payment_status varchar(32) not null default 'pending_review',
  payment_provider varchar(32) null,
  payment_amount int unsigned null,
  payment_payload json null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  primary key (id),
  unique key applications_application_code_unique (application_code),
  key applications_status_index (status),
  key applications_payment_status_index (payment_status),
  key applications_created_at_index (created_at)
);

alter table applications
  add column if not exists payment_status varchar(32) not null default 'pending_review',
  add column if not exists payment_provider varchar(32) null,
  add column if not exists payment_amount int unsigned null,
  add column if not exists payment_payload json null,
  add index if not exists applications_payment_status_index (payment_status);

create table if not exists user_roles (
  id bigint unsigned not null auto_increment,
  user_id varchar(191) not null,
  role enum('admin', 'staff') not null,
  created_at timestamp not null default current_timestamp,
  primary key (id),
  unique key user_roles_user_role_unique (user_id, role)
);

create table if not exists users (
  id bigint unsigned not null auto_increment,
  email varchar(191) not null,
  name varchar(191) null,
  password_hash varchar(255) null,
  status varchar(32) not null default 'active',
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  primary key (id),
  unique key users_email_unique (email)
);

create table if not exists cards (
  id bigint unsigned not null auto_increment,
  user_id bigint unsigned null,
  slug varchar(96) not null,
  title varchar(191) not null,
  status varchar(32) not null default 'draft',
  visibility varchar(32) not null default 'private',
  config json not null,
  ai_analysis json null,
  onboarding_payload json null,
  published_at datetime null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  primary key (id),
  unique key cards_slug_unique (slug),
  key cards_user_id_index (user_id),
  key cards_status_visibility_index (status, visibility)
);

create table if not exists card_versions (
  id bigint unsigned not null auto_increment,
  card_id bigint unsigned not null,
  version int unsigned not null,
  config json not null,
  note varchar(255) null,
  created_at timestamp not null default current_timestamp,
  primary key (id),
  unique key card_versions_card_version_unique (card_id, version),
  key card_versions_card_id_index (card_id)
);

create table if not exists assets (
  id bigint unsigned not null auto_increment,
  card_id bigint unsigned null,
  user_id bigint unsigned null,
  type varchar(64) not null,
  url text not null,
  alt varchar(255) null,
  metadata json null,
  created_at timestamp not null default current_timestamp,
  primary key (id),
  key assets_card_id_index (card_id),
  key assets_user_id_index (user_id)
);

create table if not exists payments (
  id bigint unsigned not null auto_increment,
  user_id bigint unsigned null,
  card_id bigint unsigned null,
  application_id bigint unsigned null,
  provider varchar(32) not null default 'razorpay',
  order_id varchar(191) null,
  payment_id varchar(191) null,
  signature varchar(255) null,
  amount int unsigned not null,
  currency varchar(8) not null default 'INR',
  status varchar(32) not null default 'created',
  payload json null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  primary key (id),
  key payments_order_id_index (order_id),
  key payments_payment_id_index (payment_id),
  key payments_status_index (status)
);

create table if not exists subscriptions (
  id bigint unsigned not null auto_increment,
  user_id bigint unsigned not null,
  plan varchar(64) not null,
  status varchar(32) not null default 'active',
  current_period_end datetime null,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  primary key (id),
  key subscriptions_user_id_index (user_id),
  key subscriptions_status_index (status)
);

create table if not exists leads (
  id bigint unsigned not null auto_increment,
  card_id bigint unsigned not null,
  name varchar(191) null,
  email varchar(191) null,
  phone varchar(64) null,
  message text null,
  source varchar(64) null,
  payload json null,
  created_at timestamp not null default current_timestamp,
  primary key (id),
  key leads_card_id_index (card_id),
  key leads_created_at_index (created_at)
);

create table if not exists analytics_events (
  id bigint unsigned not null auto_increment,
  card_id bigint unsigned null,
  slug varchar(96) null,
  event varchar(64) not null,
  metadata json null,
  created_at timestamp not null default current_timestamp,
  primary key (id),
  key analytics_card_id_index (card_id),
  key analytics_slug_event_index (slug, event),
  key analytics_created_at_index (created_at)
);

create table if not exists ai_logs (
  id bigint unsigned not null auto_increment,
  request_id varchar(64) not null,
  provider varchar(64) not null,
  model varchar(128) null,
  success tinyint(1) not null default 0,
  error_category varchar(64) null,
  latency_ms int unsigned null,
  payload json null,
  created_at timestamp not null default current_timestamp,
  primary key (id),
  key ai_logs_request_id_index (request_id),
  key ai_logs_provider_index (provider),
  key ai_logs_created_at_index (created_at)
);

create table if not exists plans (
  id bigint unsigned not null auto_increment,
  code varchar(64) not null,
  name varchar(191) not null,
  price int unsigned not null,
  currency varchar(8) not null default 'INR',
  features json not null,
  active tinyint(1) not null default 1,
  created_at timestamp not null default current_timestamp,
  updated_at timestamp not null default current_timestamp on update current_timestamp,
  primary key (id),
  unique key plans_code_unique (code)
);

-- ─── Auth: sessions ──────────────────────────────────────────
-- HttpOnly cookie sessions for VynkCard authentication.
-- session_token is the raw token stored in the cookie (NOT hashed —
-- it is already a 64-char random hex value with sufficient entropy).

create table if not exists sessions (
  id bigint unsigned not null auto_increment,
  session_token varchar(128) not null,
  user_id bigint unsigned not null,
  expires_at datetime not null,
  created_at timestamp not null default current_timestamp,
  primary key (id),
  unique key sessions_token_unique (session_token),
  key sessions_user_id_index (user_id),
  key sessions_expires_at_index (expires_at)
);

-- ─── Auth: password_reset_tokens ─────────────────────────────
-- Single-use, expiring reset tokens.
-- Only the SHA-256 hash of the raw token is stored here;
-- the raw token lives only in the reset URL and is never persisted.

create table if not exists password_reset_tokens (
  id bigint unsigned not null auto_increment,
  user_id bigint unsigned not null,
  token_hash varchar(128) not null,
  expires_at datetime not null,
  used_at datetime null,
  created_at timestamp not null default current_timestamp,
  primary key (id),
  unique key prt_token_hash_unique (token_hash),
  key prt_user_id_index (user_id),
  key prt_expires_at_index (expires_at)
);

-- ─── Admin: admin_audit_logs ─────────────────────────────────
-- Audit trail for admin actions. Never stores secrets or credentials.

create table if not exists admin_audit_logs (
  id bigint unsigned not null auto_increment,
  admin_user_id varchar(191) not null,
  action varchar(128) not null,
  target_type varchar(64) null,
  target_id varchar(191) null,
  detail text null,
  created_at timestamp not null default current_timestamp,
  primary key (id),
  key admin_audit_admin_user_index (admin_user_id),
  key admin_audit_action_index (action),
  key admin_audit_created_at_index (created_at)
);
