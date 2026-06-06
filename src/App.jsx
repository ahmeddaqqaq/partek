import { useState, useRef, useCallback, useEffect } from "react";

const TABLES = [
  { id: "users", group: "Users & Auth", name: "users", x: 60, y: 60,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "email", type: "VARCHAR(255)", unique: true },
      { name: "password_hash", type: "VARCHAR(255)" },
      { name: "phone", type: "VARCHAR(20)" },
      { name: "role", type: "ENUM", note: "admin|vendor|client|delivery_agent" },
      { name: "status", type: "ENUM", note: "active|inactive|suspended" },
      { name: "preferred_language", type: "ENUM", note: "ar|en" },
      { name: "last_login_at", type: "TIMESTAMP" },
      { name: "created_at", type: "TIMESTAMP" },
      { name: "updated_at", type: "TIMESTAMP" },
    ]},
  { id: "vendors", group: "Vendor Domain", name: "vendors", x: 440, y: 60,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "user_id", type: "UUID", fk: "users.id" },
      { name: "company_name_ar", type: "VARCHAR(255)" },
      { name: "company_name_en", type: "VARCHAR(255)" },
      { name: "cr_number", type: "VARCHAR(50)", unique: true },
      { name: "vat_number", type: "VARCHAR(50)" },
      { name: "status", type: "ENUM", note: "pending|approved|rejected|suspended" },
      { name: "approved_by", type: "UUID", fk: "users.id", nullable: true },
      { name: "approved_at", type: "TIMESTAMP", nullable: true },
      { name: "rejection_reason", type: "TEXT", nullable: true },
      { name: "created_at", type: "TIMESTAMP" },
      { name: "updated_at", type: "TIMESTAMP" },
    ]},
  { id: "vendor_documents", group: "Vendor Domain", name: "vendor_documents", x: 440, y: 400,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "vendor_id", type: "UUID", fk: "vendors.id" },
      { name: "document_type_id", type: "UUID", fk: "document_types.id" },
      { name: "file_url", type: "VARCHAR(500)" },
      { name: "expiry_date", type: "DATE", nullable: true },
      { name: "is_valid", type: "BOOLEAN" },
      { name: "uploaded_by", type: "UUID", fk: "users.id" },
      { name: "validated_by", type: "UUID", fk: "users.id", nullable: true },
      { name: "uploaded_at", type: "TIMESTAMP" },
    ]},
  { id: "document_types", group: "Vendor Domain", name: "document_types", x: 440, y: 680,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "name_ar", type: "VARCHAR(100)" },
      { name: "name_en", type: "VARCHAR(100)" },
      { name: "is_required", type: "BOOLEAN" },
      { name: "is_active", type: "BOOLEAN" },
    ]},
  { id: "locations", group: "Locations", name: "locations", x: 60, y: 400,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "name", type: "VARCHAR(255)" },
      { name: "address_line", type: "VARCHAR(500)", note: "simple description of location" },
      { name: "lat", type: "DECIMAL(10,7)" },
      { name: "lng", type: "DECIMAL(10,7)" },
    ]},
  { id: "vendor_locations", group: "Locations", name: "vendor_locations", x: 60, y: 620,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "vendor_id", type: "UUID", fk: "vendors.id" },
      { name: "location_id", type: "UUID", fk: "locations.id" },
    ]},
  { id: "client_locations", group: "Locations", name: "client_locations", x: 60, y: 780,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "client_id", type: "UUID", fk: "clients.id" },
      { name: "location_id", type: "UUID", fk: "locations.id" },
    ]},
  { id: "clients", group: "Client Domain", name: "clients", x: 880, y: 60,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "company_name_ar", type: "VARCHAR(255)" },
      { name: "company_name_en", type: "VARCHAR(255)" },
      { name: "cr_number", type: "VARCHAR(50)", unique: true },
      { name: "vat_number", type: "VARCHAR(50)" },
      { name: "status", type: "ENUM", note: "pending|approved|rejected|suspended" },
      { name: "approved_by", type: "UUID", fk: "users.id", nullable: true },
      { name: "approved_at", type: "TIMESTAMP", nullable: true },
      { name: "rejection_reason", type: "TEXT", nullable: true },
      { name: "created_at", type: "TIMESTAMP" },
      { name: "updated_at", type: "TIMESTAMP" },
    ]},
  { id: "client_users", group: "Client Domain", name: "client_users", x: 880, y: 360,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "client_id", type: "UUID", fk: "clients.id" },
      { name: "user_id", type: "UUID", fk: "users.id" },
      { name: "org_role", type: "ENUM", note: "submitter|approver|escalation_manager" },
      { name: "is_active", type: "BOOLEAN" },
      { name: "created_at", type: "TIMESTAMP" },
    ]},
  { id: "categories", group: "Catalog Domain", name: "categories", x: 1300, y: 60,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "name_ar", type: "VARCHAR(255)" },
      { name: "name_en", type: "VARCHAR(255)" },
      { name: "parent_id", type: "UUID", fk: "categories.id", nullable: true },
      { name: "is_active", type: "BOOLEAN" },
      { name: "created_at", type: "TIMESTAMP" },
    ]},
  { id: "vehicle_makes", group: "Catalog Domain", name: "vehicle_makes", x: 1300, y: 280,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "name_ar", type: "VARCHAR(100)" },
      { name: "name_en", type: "VARCHAR(100)" },
      { name: "logo_url", type: "VARCHAR(500)", nullable: true },
    ]},
  { id: "vehicle_models", group: "Catalog Domain", name: "vehicle_models", x: 1300, y: 470,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "make_id", type: "UUID", fk: "vehicle_makes.id" },
      { name: "name_ar", type: "VARCHAR(100)" },
      { name: "name_en", type: "VARCHAR(100)" },
    ]},
  { id: "vehicles", group: "Catalog Domain", name: "vehicles", x: 1300, y: 650,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "make_id", type: "UUID", fk: "vehicle_makes.id" },
      { name: "model_id", type: "UUID", fk: "vehicle_models.id" },
      { name: "trim", type: "VARCHAR(100)", nullable: true },
      { name: "year", type: "SMALLINT" },
      { name: "vin", type: "VARCHAR(17)", nullable: true },
    ]},
  { id: "brands", group: "Catalog Domain", name: "brands", x: 1680, y: 60,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "name_ar", type: "VARCHAR(100)" },
      { name: "name_en", type: "VARCHAR(100)" },
      { name: "brand_type", type: "ENUM", note: "oem|aftermarket" },
    ]},
  { id: "products", group: "Catalog Domain", name: "products", x: 1680, y: 260,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "vendor_id", type: "UUID", fk: "vendors.id" },
      { name: "category_id", type: "UUID", fk: "categories.id" },
      { name: "brand_id", type: "UUID", fk: "brands.id", nullable: true },
      { name: "oem_part_number", type: "VARCHAR(100)", nullable: true },
      { name: "name_ar", type: "VARCHAR(255)" },
      { name: "name_en", type: "VARCHAR(255)" },
      { name: "exw_price_sar", type: "DECIMAL(10,2)", nullable: true, note: "null = EXW not offered" },
      { name: "d2d_price_sar", type: "DECIMAL(10,2)", nullable: true, note: "null = D2D not offered" },
      { name: "stock_quantity", type: "INT" },
      { name: "weight_kg", type: "DECIMAL(8,2)", nullable: true },
      { name: "length_cm", type: "DECIMAL(8,2)", nullable: true },
      { name: "width_cm", type: "DECIMAL(8,2)", nullable: true },
      { name: "height_cm", type: "DECIMAL(8,2)", nullable: true },
      { name: "is_active", type: "BOOLEAN" },
      { name: "quality_validated", type: "BOOLEAN" },
      { name: "created_at", type: "TIMESTAMP" },
      { name: "updated_at", type: "TIMESTAMP" },
    ]},
  { id: "product_import_jobs", group: "Catalog Domain", name: "product_import_jobs", x: 2060, y: 260,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "vendor_id", type: "UUID", fk: "vendors.id" },
      { name: "uploaded_by", type: "UUID", fk: "users.id" },
      { name: "file_url", type: "VARCHAR(500)" },
      { name: "status", type: "ENUM", note: "pending|processing|completed|failed|partial" },
      { name: "total_rows", type: "INT" },
      { name: "succeeded_rows", type: "INT" },
      { name: "failed_rows", type: "INT" },
      { name: "error_report_url", type: "VARCHAR(500)", nullable: true, note: "downloadable row-level errors" },
      { name: "started_at", type: "TIMESTAMP", nullable: true },
      { name: "completed_at", type: "TIMESTAMP", nullable: true },
      { name: "created_at", type: "TIMESTAMP" },
    ]},
  { id: "part_numbers", group: "Catalog Domain", name: "part_numbers", x: 1680, y: 620,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "product_id", type: "UUID", fk: "products.id" },
      { name: "part_number", type: "VARCHAR(100)" },
      { name: "source", type: "VARCHAR(100)" },
    ]},
  { id: "product_images", group: "Catalog Domain", name: "product_images", x: 1680, y: 820,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "product_id", type: "UUID", fk: "products.id" },
      { name: "image_url", type: "VARCHAR(500)" },
      { name: "is_hero", type: "BOOLEAN" },
      { name: "sort_order", type: "SMALLINT" },
      { name: "created_at", type: "TIMESTAMP" },
    ]},
  { id: "product_vehicle_compat", group: "Catalog Domain", name: "product_vehicle_compatibility", x: 1300, y: 880,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "product_id", type: "UUID", fk: "products.id" },
      { name: "vehicle_id", type: "UUID", fk: "vehicles.id" },
    ]},
  { id: "rfqs", group: "RFQ & Bidding", name: "rfqs", x: 440, y: 860,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "client_id", type: "UUID", fk: "clients.id" },
      { name: "created_by", type: "UUID", fk: "client_users.id" },
      { name: "rfq_number", type: "VARCHAR(50)", unique: true },
      { name: "preferred_delivery_date", type: "DATE" },
      { name: "bid_deadline", type: "TIMESTAMP" },
      { name: "status", type: "ENUM", note: "draft|open|closed|awarded|cancelled|expired" },
      { name: "created_at", type: "TIMESTAMP" },
      { name: "updated_at", type: "TIMESTAMP" },
    ]},
  { id: "rfq_line_items", group: "RFQ & Bidding", name: "rfq_line_items", x: 880, y: 700,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "rfq_id", type: "UUID", fk: "rfqs.id" },
      { name: "vehicle_id", type: "UUID", fk: "vehicles.id", nullable: true },
      { name: "product_id", type: "UUID", fk: "products.id", nullable: true },
      { name: "part_description", type: "TEXT" },
      { name: "quantity", type: "INT" },
      { name: "specifications", type: "TEXT", nullable: true },
    ]},
  { id: "bids", group: "RFQ & Bidding", name: "bids", x: 440, y: 1100,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "rfq_id", type: "UUID", fk: "rfqs.id" },
      { name: "vendor_id", type: "UUID", fk: "vendors.id", note: "masked from client" },
      { name: "anonymous_label", type: "VARCHAR(20)" },
      { name: "incoterm", type: "ENUM", note: "exw|d2d" },
      { name: "estimated_delivery_days", type: "SMALLINT" },
      { name: "notes", type: "TEXT", nullable: true },
      { name: "status", type: "ENUM", note: "submitted|awarded|rejected|withdrawn" },
      { name: "submitted_at", type: "TIMESTAMP" },
      { name: "updated_at", type: "TIMESTAMP" },
    ]},
  { id: "bid_line_items", group: "RFQ & Bidding", name: "bid_line_items", x: 880, y: 1000,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "bid_id", type: "UUID", fk: "bids.id" },
      { name: "rfq_line_item_id", type: "UUID", fk: "rfq_line_items.id" },
      { name: "product_id", type: "UUID", fk: "products.id", nullable: true },
      { name: "exw_unit_price_sar", type: "DECIMAL(10,2)" },
      { name: "d2d_unit_price_sar", type: "DECIMAL(10,2)" },
      { name: "quantity_available", type: "INT" },
    ]},
  { id: "bid_award_snapshot", group: "Price Snapshots", name: "bid_award_snapshot", x: 440, y: 1380,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "bid_id", type: "UUID", fk: "bids.id" },
      { name: "rfq_id", type: "UUID", fk: "rfqs.id" },
      { name: "client_id", type: "UUID", fk: "clients.id" },
      { name: "vendor_id", type: "UUID", fk: "vendors.id" },
      { name: "selected_incoterm", type: "ENUM", note: "exw|d2d" },
      { name: "total_amount_sar", type: "DECIMAL(12,2)" },
      { name: "line_items_json", type: "JSONB", note: "frozen prices" },
      { name: "awarded_at", type: "TIMESTAMP" },
      { name: "awarded_by", type: "UUID", fk: "client_users.id" },
    ]},
  { id: "po_confirmation_snapshot", group: "Price Snapshots", name: "po_confirmation_snapshot", x: 880, y: 1380,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "po_id", type: "UUID", fk: "purchase_orders.id" },
      { name: "bid_award_snapshot_id", type: "UUID", fk: "bid_award_snapshot.id" },
      { name: "selected_incoterm", type: "ENUM", note: "exw|d2d" },
      { name: "total_amount_sar", type: "DECIMAL(12,2)" },
      { name: "vat_amount_sar", type: "DECIMAL(10,2)" },
      { name: "line_items_json", type: "JSONB", note: "frozen final prices" },
      { name: "confirmed_at", type: "TIMESTAMP" },
      { name: "confirmed_by", type: "UUID", fk: "users.id" },
    ]},
  { id: "carts", group: "Cart & Direct Buy", name: "carts", x: 880, y: 1080,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "client_id", type: "UUID", fk: "clients.id" },
      { name: "client_user_id", type: "UUID", fk: "client_users.id" },
      { name: "status", type: "ENUM", note: "active|converted|abandoned" },
      { name: "created_at", type: "TIMESTAMP" },
      { name: "updated_at", type: "TIMESTAMP" },
    ]},
  { id: "cart_items", group: "Cart & Direct Buy", name: "cart_items", x: 1300, y: 1080,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "cart_id", type: "UUID", fk: "carts.id" },
      { name: "product_id", type: "UUID", fk: "products.id" },
      { name: "vendor_id", type: "UUID", fk: "vendors.id", note: "denormalized for grouping" },
      { name: "quantity", type: "INT" },
      { name: "selected_incoterm", type: "ENUM", note: "exw|d2d" },
      { name: "unit_price_snapshot_sar", type: "DECIMAL(10,2)", note: "locked at add-time" },
      { name: "added_at", type: "TIMESTAMP" },
      { name: "price_locked_until", type: "TIMESTAMP", note: "added_at + 48h" },
      { name: "is_stale", type: "BOOLEAN", note: "true once lock expires → refresh price" },
      { name: "stock_status", type: "ENUM", note: "in_stock|out_of_stock" },
    ]},
  { id: "purchase_orders", group: "Order Domain", name: "purchase_orders", x: 440, y: 1660,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "po_number", type: "VARCHAR(50)", unique: true },
      { name: "source_type", type: "ENUM", note: "rfq|direct" },
      { name: "cart_id", type: "UUID", fk: "carts.id", nullable: true },
      { name: "rfq_id", type: "UUID", fk: "rfqs.id", nullable: true },
      { name: "bid_id", type: "UUID", fk: "bids.id", nullable: true },
      { name: "client_id", type: "UUID", fk: "clients.id" },
      { name: "vendor_id", type: "UUID", fk: "vendors.id" },
      { name: "created_by", type: "UUID", fk: "client_users.id" },
      { name: "selected_incoterm", type: "ENUM", note: "exw|d2d" },
      { name: "total_amount_sar", type: "DECIMAL(12,2)" },
      { name: "status", type: "ENUM", note: "pending|approved|rejected|confirmed|cancelled" },
      { name: "approved_by", type: "UUID", fk: "client_users.id", nullable: true },
      { name: "approved_at", type: "TIMESTAMP", nullable: true },
      { name: "created_at", type: "TIMESTAMP" },
      { name: "updated_at", type: "TIMESTAMP" },
    ]},
  { id: "po_line_items", group: "Order Domain", name: "po_line_items", x: 880, y: 1660,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "po_id", type: "UUID", fk: "purchase_orders.id" },
      { name: "bid_line_item_id", type: "UUID", fk: "bid_line_items.id" },
      { name: "product_id", type: "UUID", fk: "products.id", nullable: true },
      { name: "description", type: "VARCHAR(255)" },
      { name: "quantity", type: "INT" },
      { name: "unit_price_sar", type: "DECIMAL(10,2)" },
      { name: "line_total_sar", type: "DECIMAL(12,2)" },
    ]},
  { id: "orders", group: "Order Domain", name: "orders", x: 440, y: 1940,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "order_number", type: "VARCHAR(50)", unique: true },
      { name: "po_id", type: "UUID", fk: "purchase_orders.id" },
      { name: "source_type", type: "ENUM", note: "rfq|direct" },
      { name: "vendor_id", type: "UUID", fk: "vendors.id" },
      { name: "client_id", type: "UUID", fk: "clients.id" },
      { name: "created_by", type: "UUID", fk: "users.id" },
      { name: "selected_incoterm", type: "ENUM", note: "exw|d2d" },
      { name: "status", type: "ENUM", note: "pending|confirmed|preparing|in_transit|delivered|completed|cancelled" },
      { name: "total_amount_sar", type: "DECIMAL(12,2)" },
      { name: "platform_fee_sar", type: "DECIMAL(10,2)" },
      { name: "net_vendor_amount_sar", type: "DECIMAL(12,2)" },
      { name: "created_at", type: "TIMESTAMP" },
      { name: "updated_at", type: "TIMESTAMP" },
    ]},
  { id: "order_status_history", group: "Order Domain", name: "order_status_history", x: 880, y: 1940,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "order_id", type: "UUID", fk: "orders.id" },
      { name: "previous_status", type: "VARCHAR(30)" },
      { name: "new_status", type: "VARCHAR(30)" },
      { name: "changed_by", type: "UUID", fk: "users.id" },
      { name: "reason", type: "TEXT", nullable: true },
      { name: "changed_at", type: "TIMESTAMP" },
    ]},
  { id: "payments", group: "Payment Domain", name: "payments", x: 440, y: 2220,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "order_id", type: "UUID", fk: "orders.id" },
      { name: "payment_type", type: "ENUM", note: "collection|refund" },
      { name: "amount_sar", type: "DECIMAL(12,2)" },
      { name: "psp_reference", type: "VARCHAR(255)" },
      { name: "psp_provider", type: "VARCHAR(50)" },
      { name: "status", type: "ENUM", note: "initiated|succeeded|failed" },
      { name: "failure_code", type: "VARCHAR(50)", nullable: true },
      { name: "created_at", type: "TIMESTAMP" },
      { name: "updated_at", type: "TIMESTAMP" },
    ]},
  { id: "vendor_disbursements", group: "Payment Domain", name: "vendor_disbursements", x: 880, y: 2220,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "order_id", type: "UUID", fk: "orders.id" },
      { name: "vendor_id", type: "UUID", fk: "vendors.id" },
      { name: "gross_amount_sar", type: "DECIMAL(12,2)" },
      { name: "platform_fee_sar", type: "DECIMAL(10,2)" },
      { name: "platform_fee_pct", type: "DECIMAL(5,2)" },
      { name: "net_amount_sar", type: "DECIMAL(12,2)" },
      { name: "psp_reference", type: "VARCHAR(255)", nullable: true },
      { name: "status", type: "ENUM", note: "pending|initiated|completed|failed" },
      { name: "settlement_due_date", type: "DATE" },
      { name: "completed_at", type: "TIMESTAMP", nullable: true },
      { name: "created_at", type: "TIMESTAMP" },
    ]},
  { id: "delivery_agents", group: "Delivery Domain", name: "delivery_agents", x: 1300, y: 1940,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "user_id", type: "UUID", fk: "users.id" },
      { name: "carrier_name", type: "VARCHAR(100)" },
      { name: "agent_code", type: "VARCHAR(50)" },
      { name: "is_active", type: "BOOLEAN" },
      { name: "created_at", type: "TIMESTAMP" },
    ]},
  { id: "delivery_tasks", group: "Delivery Domain", name: "delivery_tasks", x: 1300, y: 2160,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "order_id", type: "UUID", fk: "orders.id" },
      { name: "agent_id", type: "UUID", fk: "delivery_agents.id", nullable: true },
      { name: "delivery_hash", type: "VARCHAR(255)" },
      { name: "carrier_reference", type: "VARCHAR(100)", nullable: true },
      { name: "pickup_address", type: "TEXT" },
      { name: "delivery_address", type: "TEXT" },
      { name: "item_manifest", type: "JSONB" },
      { name: "status", type: "ENUM", note: "assigned|pickup_confirmed|in_transit|delivered|failed" },
      { name: "assigned_by", type: "UUID", fk: "users.id", nullable: true },
      { name: "estimated_delivery", type: "DATE" },
      { name: "created_at", type: "TIMESTAMP" },
      { name: "updated_at", type: "TIMESTAMP" },
    ]},
  { id: "proof_of_delivery", group: "Delivery Domain", name: "proof_of_delivery", x: 1300, y: 2480,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "delivery_task_id", type: "UUID", fk: "delivery_tasks.id" },
      { name: "agent_id", type: "UUID", fk: "delivery_agents.id" },
      { name: "photo_url", type: "VARCHAR(500)" },
      { name: "signature_url", type: "VARCHAR(500)", nullable: true },
      { name: "recipient_name", type: "VARCHAR(100)" },
      { name: "geolocation_lat", type: "DECIMAL(10,7)", nullable: true },
      { name: "geolocation_lng", type: "DECIMAL(10,7)", nullable: true },
      { name: "captured_at", type: "TIMESTAMP" },
    ]},
  { id: "zatca_invoices", group: "Compliance", name: "zatca_invoices", x: 60, y: 2220,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "order_id", type: "UUID", fk: "orders.id" },
      { name: "invoice_number", type: "VARCHAR(50)", unique: true },
      { name: "invoice_type", type: "ENUM", note: "standard|credit_note" },
      { name: "total_amount_sar", type: "DECIMAL(12,2)" },
      { name: "vat_amount_sar", type: "DECIMAL(10,2)" },
      { name: "xml_document_url", type: "VARCHAR(500)" },
      { name: "cryptographic_hash", type: "VARCHAR(255)" },
      { name: "zatca_reference", type: "VARCHAR(255)", nullable: true },
      { name: "submission_status", type: "ENUM", note: "pending|submitted|accepted|rejected|retry" },
      { name: "failure_code", type: "VARCHAR(100)", nullable: true },
      { name: "submitted_at", type: "TIMESTAMP", nullable: true },
      { name: "created_at", type: "TIMESTAMP" },
    ]},
  { id: "return_requests", group: "Returns", name: "return_requests", x: 60, y: 2520,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "order_id", type: "UUID", fk: "orders.id" },
      { name: "client_id", type: "UUID", fk: "clients.id" },
      { name: "reason_code", type: "VARCHAR(50)" },
      { name: "reason_description", type: "TEXT" },
      { name: "photo_evidence_url", type: "VARCHAR(500)", nullable: true },
      { name: "status", type: "ENUM", note: "requested|under_review|approved|rejected|refunded" },
      { name: "mediated_by", type: "UUID", fk: "users.id", nullable: true },
      { name: "resolution_notes", type: "TEXT", nullable: true },
      { name: "refund_amount_sar", type: "DECIMAL(12,2)", nullable: true },
      { name: "created_at", type: "TIMESTAMP" },
      { name: "updated_at", type: "TIMESTAMP" },
    ]},
  { id: "audit_logs", group: "Audit & System", name: "audit_logs", x: 60, y: 2060,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "actor_id", type: "UUID", fk: "users.id" },
      { name: "entity_type", type: "VARCHAR(50)" },
      { name: "entity_id", type: "UUID" },
      { name: "action", type: "VARCHAR(50)" },
      { name: "previous_state", type: "JSONB", nullable: true },
      { name: "new_state", type: "JSONB", nullable: true },
      { name: "metadata", type: "JSONB", nullable: true },
      { name: "ip_address", type: "VARCHAR(45)" },
      { name: "created_at", type: "TIMESTAMP", note: "IMMUTABLE" },
    ]},
  { id: "notifications", group: "Audit & System", name: "notifications", x: 440, y: 2520,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "user_id", type: "UUID", fk: "users.id" },
      { name: "notification_type", type: "VARCHAR(50)" },
      { name: "title_ar", type: "VARCHAR(255)" },
      { name: "title_en", type: "VARCHAR(255)" },
      { name: "message_ar", type: "TEXT" },
      { name: "message_en", type: "TEXT" },
      { name: "entity_type", type: "VARCHAR(50)", nullable: true },
      { name: "entity_id", type: "UUID", nullable: true },
      { name: "is_read", type: "BOOLEAN" },
      { name: "created_at", type: "TIMESTAMP" },
    ]},
  { id: "platform_fee_invoices", group: "Payment Domain", name: "platform_fee_invoices", x: 880, y: 2520,
    columns: [
      { name: "id", type: "UUID", pk: true },
      { name: "disbursement_id", type: "UUID", fk: "vendor_disbursements.id" },
      { name: "vendor_id", type: "UUID", fk: "vendors.id" },
      { name: "fee_amount_sar", type: "DECIMAL(10,2)" },
      { name: "vat_on_fee_sar", type: "DECIMAL(10,2)" },
      { name: "zatca_invoice_id", type: "UUID", fk: "zatca_invoices.id", nullable: true },
      { name: "created_at", type: "TIMESTAMP" },
    ]},
];

const RELATIONSHIPS = [
  { from: "vendors", fromCol: "user_id", to: "users", toCol: "id", type: "N:1" },
  { from: "vendor_documents", fromCol: "vendor_id", to: "vendors", toCol: "id", type: "N:1" },
  { from: "vendor_documents", fromCol: "document_type_id", to: "document_types", toCol: "id", type: "N:1" },
  { from: "vendor_documents", fromCol: "uploaded_by", to: "users", toCol: "id", type: "N:1" },
  { from: "vendor_locations", fromCol: "vendor_id", to: "vendors", toCol: "id", type: "N:1" },
  { from: "vendor_locations", fromCol: "location_id", to: "locations", toCol: "id", type: "N:1" },
  { from: "client_locations", fromCol: "client_id", to: "clients", toCol: "id", type: "N:1" },
  { from: "client_locations", fromCol: "location_id", to: "locations", toCol: "id", type: "N:1" },
  { from: "client_users", fromCol: "client_id", to: "clients", toCol: "id", type: "N:1" },
  { from: "client_users", fromCol: "user_id", to: "users", toCol: "id", type: "1:1" },
  { from: "vehicle_models", fromCol: "make_id", to: "vehicle_makes", toCol: "id", type: "N:1" },
  { from: "vehicles", fromCol: "make_id", to: "vehicle_makes", toCol: "id", type: "N:1" },
  { from: "vehicles", fromCol: "model_id", to: "vehicle_models", toCol: "id", type: "N:1" },
  { from: "products", fromCol: "vendor_id", to: "vendors", toCol: "id", type: "N:1" },
  { from: "products", fromCol: "category_id", to: "categories", toCol: "id", type: "N:1" },
  { from: "products", fromCol: "brand_id", to: "brands", toCol: "id", type: "N:1" },
  { from: "part_numbers", fromCol: "product_id", to: "products", toCol: "id", type: "N:1" },
  { from: "product_import_jobs", fromCol: "vendor_id", to: "vendors", toCol: "id", type: "N:1" },
  { from: "product_import_jobs", fromCol: "uploaded_by", to: "users", toCol: "id", type: "N:1" },
  { from: "product_images", fromCol: "product_id", to: "products", toCol: "id", type: "N:1" },
  { from: "product_vehicle_compat", fromCol: "product_id", to: "products", toCol: "id", type: "N:1" },
  { from: "product_vehicle_compat", fromCol: "vehicle_id", to: "vehicles", toCol: "id", type: "N:1" },
  { from: "rfqs", fromCol: "client_id", to: "clients", toCol: "id", type: "N:1" },
  { from: "rfqs", fromCol: "created_by", to: "client_users", toCol: "id", type: "N:1" },
  { from: "rfq_line_items", fromCol: "rfq_id", to: "rfqs", toCol: "id", type: "N:1" },
  { from: "rfq_line_items", fromCol: "vehicle_id", to: "vehicles", toCol: "id", type: "N:1" },
  { from: "bids", fromCol: "rfq_id", to: "rfqs", toCol: "id", type: "N:1" },
  { from: "bids", fromCol: "vendor_id", to: "vendors", toCol: "id", type: "N:1" },
  { from: "bid_line_items", fromCol: "bid_id", to: "bids", toCol: "id", type: "N:1" },
  { from: "bid_line_items", fromCol: "rfq_line_item_id", to: "rfq_line_items", toCol: "id", type: "N:1" },
  { from: "bid_award_snapshot", fromCol: "bid_id", to: "bids", toCol: "id", type: "1:1" },
  { from: "bid_award_snapshot", fromCol: "rfq_id", to: "rfqs", toCol: "id", type: "N:1" },
  { from: "po_confirmation_snapshot", fromCol: "po_id", to: "purchase_orders", toCol: "id", type: "1:1" },
  { from: "po_confirmation_snapshot", fromCol: "bid_award_snapshot_id", to: "bid_award_snapshot", toCol: "id", type: "1:1" },
  { from: "purchase_orders", fromCol: "rfq_id", to: "rfqs", toCol: "id", type: "N:1" },
  { from: "purchase_orders", fromCol: "cart_id", to: "carts", toCol: "id", type: "N:1" },
  { from: "carts", fromCol: "client_id", to: "clients", toCol: "id", type: "N:1" },
  { from: "carts", fromCol: "client_user_id", to: "client_users", toCol: "id", type: "N:1" },
  { from: "cart_items", fromCol: "cart_id", to: "carts", toCol: "id", type: "N:1" },
  { from: "cart_items", fromCol: "product_id", to: "products", toCol: "id", type: "N:1" },
  { from: "cart_items", fromCol: "vendor_id", to: "vendors", toCol: "id", type: "N:1" },
  { from: "purchase_orders", fromCol: "bid_id", to: "bids", toCol: "id", type: "1:1" },
  { from: "purchase_orders", fromCol: "client_id", to: "clients", toCol: "id", type: "N:1" },
  { from: "purchase_orders", fromCol: "vendor_id", to: "vendors", toCol: "id", type: "N:1" },
  { from: "po_line_items", fromCol: "po_id", to: "purchase_orders", toCol: "id", type: "N:1" },
  { from: "po_line_items", fromCol: "bid_line_item_id", to: "bid_line_items", toCol: "id", type: "N:1" },
  { from: "orders", fromCol: "po_id", to: "purchase_orders", toCol: "id", type: "1:1" },
  { from: "orders", fromCol: "vendor_id", to: "vendors", toCol: "id", type: "N:1" },
  { from: "orders", fromCol: "client_id", to: "clients", toCol: "id", type: "N:1" },
  { from: "order_status_history", fromCol: "order_id", to: "orders", toCol: "id", type: "N:1" },
  { from: "payments", fromCol: "order_id", to: "orders", toCol: "id", type: "N:1" },
  { from: "vendor_disbursements", fromCol: "order_id", to: "orders", toCol: "id", type: "1:1" },
  { from: "vendor_disbursements", fromCol: "vendor_id", to: "vendors", toCol: "id", type: "N:1" },
  { from: "delivery_agents", fromCol: "user_id", to: "users", toCol: "id", type: "1:1" },
  { from: "delivery_tasks", fromCol: "order_id", to: "orders", toCol: "id", type: "1:1" },
  { from: "delivery_tasks", fromCol: "agent_id", to: "delivery_agents", toCol: "id", type: "N:1" },
  { from: "proof_of_delivery", fromCol: "delivery_task_id", to: "delivery_tasks", toCol: "id", type: "1:1" },
  { from: "proof_of_delivery", fromCol: "agent_id", to: "delivery_agents", toCol: "id", type: "N:1" },
  { from: "zatca_invoices", fromCol: "order_id", to: "orders", toCol: "id", type: "N:1" },
  { from: "return_requests", fromCol: "order_id", to: "orders", toCol: "id", type: "N:1" },
  { from: "return_requests", fromCol: "client_id", to: "clients", toCol: "id", type: "N:1" },
  { from: "platform_fee_invoices", fromCol: "disbursement_id", to: "vendor_disbursements", toCol: "id", type: "1:1" },
  { from: "platform_fee_invoices", fromCol: "vendor_id", to: "vendors", toCol: "id", type: "N:1" },
];

const GROUP_COLORS = {
  "Users & Auth":    { accent: "#e94560" },
  "Vendor Domain":   { accent: "#f5a623" },
  "Locations":       { accent: "#a78bfa" },
  "Client Domain":   { accent: "#4fc3f7" },
  "Catalog Domain":  { accent: "#66bb6a" },
  "Cart & Direct Buy": { accent: "#14b8a6" },
  "RFQ & Bidding":   { accent: "#ff7043" },
  "Price Snapshots": { accent: "#f472b6" },
  "Order Domain":    { accent: "#42a5f5" },
  "Payment Domain":  { accent: "#fdd835" },
  "Delivery Domain": { accent: "#26c6da" },
  "Compliance":      { accent: "#ef5350" },
  "Returns":         { accent: "#ec407a" },
  "Audit & System":  { accent: "#78909c" },
};

const FLOWS = [
  { id: "admin", label: "Admin", color: "#e94560",
    steps: [
      { id: "a1", text: "Login" },
      { id: "a2", text: "Review Vendor Application" },
      { id: "a3", branches: [{ label: "Approve", color: "#66bb6a" }, { label: "Reject / Request Info", color: "#ef5350" }] },
      { id: "a4", text: "Vendor Goes Live" },
      { id: "a5", text: "Review Client Application" },
      { id: "a6", branches: [{ label: "Approve", color: "#66bb6a" }, { label: "Reject", color: "#ef5350" }] },
      { id: "a7", text: "Client Goes Live" },
      { id: "a8", text: "Manage Catalog / Products" },
      { id: "a9", text: "Monitor Orders & Disputes" },
      { id: "a10", text: "Trigger Vendor Disbursements" },
    ]},
  { id: "vendor", label: "Vendor", color: "#f5a623",
    steps: [
      { id: "v1", text: "Register & Upload Documents" },
      { id: "v2", text: "Wait for Admin Approval" },
      { id: "v3", text: "Add Products + Part Numbers + Images" },
      { id: "v4", text: "Receive RFQ Notification" },
      { id: "v5", text: "Submit Bid (EXW & D2D prices per line)" },
      { id: "v6", text: "Wait for Award Decision" },
      { id: "v7", branches: [{ label: "Awarded", color: "#66bb6a" }, { label: "Not Awarded", color: "#8b949e" }] },
      { id: "v8", text: "Confirm PO" },
      { id: "v9", text: "Prepare & Ship Order" },
      { id: "v10", text: "Receive Disbursement after Delivery" },
    ]},
  { id: "vendor_catalog", label: "Vendor — Product Management", color: "#f59e0b",
    steps: [
      { id: "vc1", text: "Open Product Catalog" },
      { id: "vc2", branches: [{ label: "Single Product (manual)", color: "#66bb6a" }, { label: "Mass Import (CSV/Excel)", color: "#f472b6" }] },
      { id: "vc3", text: "Set Name (AR / EN) & Category" },
      { id: "vc4", text: "Select Brand & Brand Type (OEM / Aftermarket)" },
      { id: "vc5", text: "Add OEM Part Number (optional)" },
      { id: "vc6", text: "Add Multiple Part Numbers + Source" },
      { id: "vc7", text: "Set Prices: EXW &/or D2D (either or both)" },
      { id: "vc8", text: "Set Stock, Weight & Dimensions (L×W×H)" },
      { id: "vc9", text: "Upload Images + Mark Hero Image" },
      { id: "vc10", text: "Map Vehicle Compatibility (make/model/trim/year)" },
      { id: "vc11", branches: [{ label: "Save as Active", color: "#66bb6a" }, { label: "Save as Draft (inactive)", color: "#8b949e" }] },
      { id: "vc12", text: "Admin Quality Validation (Gate G)" },
      { id: "vc13", text: "Product Live in Catalog" },
      { id: "vc14", text: "Ongoing: Update Stock / Toggle Active" },
    ]},
  { id: "vendor_import", label: "Vendor — Mass Import", color: "#f472b6",
    steps: [
      { id: "vi1", text: "Download CSV / Excel Template" },
      { id: "vi2", text: "One row per vehicle; repeat part_number to group" },
      { id: "vi3", text: "Pack alt numbers in 1 cell: OE:xxx;AM:yyy" },
      { id: "vi4", text: "Upload File → Import Job Created" },
      { id: "vi5", text: "Group rows by part_number → build product" },
      { id: "vi6", text: "Resolve each vehicle to vehicles table" },
      { id: "vi7", branches: [{ label: "All Rows Valid", color: "#66bb6a" }, { label: "Some Rows Failed", color: "#ef5350" }] },
      { id: "vi8", text: "Download Row-Level Error Report" },
      { id: "vi9", text: "Fix & Re-upload Failed Rows" },
      { id: "vi10", text: "Products + Compat + Part Numbers Created" },
      { id: "vi11", text: "Admin Quality Validation → Live" },
    ]},
  { id: "client", label: "Client", color: "#4fc3f7",
    steps: [
      { id: "c1", text: "Register Company & Add Users" },
      { id: "c2", text: "Wait for Admin Approval" },
      { id: "c3", branches: [{ label: "RFQ / Bidding Path", color: "#ff7043" }, { label: "Direct Catalog Buy", color: "#14b8a6" }] },
      { id: "c4", text: "Add to Cart / Award Bid (price locked)" },
      { id: "c5", text: "Submitter Creates PO (per vendor)" },
      { id: "c6", branches: [{ label: "Approver Signs Off", color: "#66bb6a" }, { label: "Rejected", color: "#ef5350" }] },
      { id: "c7", text: "PO Confirmed → Snapshot Captured" },
      { id: "c8", text: "Pay Invoice" },
      { id: "c9", text: "Track Delivery" },
      { id: "c10", text: "Confirm Receipt" },
    ]},
  { id: "delivery", label: "Delivery Agent", color: "#26c6da",
    steps: [
      { id: "d1", text: "Login" },
      { id: "d2", text: "View Assigned Delivery Tasks" },
      { id: "d3", text: "Verify Delivery Hash / QR" },
      { id: "d4", text: "Confirm Pickup from Vendor" },
      { id: "d5", text: "Transit to Client" },
      { id: "d6", text: "Capture Proof of Delivery" },
      { id: "d7", text: "Mark Delivered → Order Completed" },
    ]},
  { id: "approval", label: "Client Approval Chain", color: "#ab47bc",
    steps: [
      { id: "ap1", text: "Submitter Creates PO" },
      { id: "ap2", text: "Routed to Approver by Role" },
      { id: "ap3", text: "Approver Reviews PO & Price" },
      { id: "ap4", branches: [{ label: "Approve", color: "#66bb6a" }, { label: "Reject (back to submitter)", color: "#ef5350" }, { label: "Escalate", color: "#f5a623" }] },
      { id: "ap5", text: "Escalation Manager Decides" },
      { id: "ap6", text: "PO Confirmed → Snapshot Captured" },
      { id: "ap7", text: "Order Generated" },
    ]},
  { id: "payment", label: "Payment & Disbursement", color: "#fdd835",
    steps: [
      { id: "pm1", text: "Client Pays Invoice (via PSP)" },
      { id: "pm2", branches: [{ label: "Payment Succeeded", color: "#66bb6a" }, { label: "Payment Failed → retry", color: "#ef5350" }] },
      { id: "pm3", text: "Platform Holds Funds" },
      { id: "pm4", text: "Order Fulfilled & Delivered" },
      { id: "pm5", text: "Deduct Platform Fee + VAT" },
      { id: "pm6", text: "Disbursement Scheduled (settlement date)" },
      { id: "pm7", text: "Net Amount Settled to Vendor" },
      { id: "pm8", text: "Platform Fee Invoice Issued" },
    ]},
  { id: "returns", label: "Returns & Disputes", color: "#ec407a",
    steps: [
      { id: "rt1", text: "Client Raises Return (reason + photos)" },
      { id: "rt2", text: "Admin Reviews / Mediates" },
      { id: "rt3", branches: [{ label: "Approve Return", color: "#66bb6a" }, { label: "Reject", color: "#ef5350" }] },
      { id: "rt4", text: "Schedule Pickup of Item" },
      { id: "rt5", text: "Item Received & Inspected" },
      { id: "rt6", text: "Refund Processed → Credit Note (ZATCA)" },
      { id: "rt7", text: "Client Notified of Resolution" },
    ]},
];

const COL_H = 20, HEADER_H = 32, TABLE_W = 340, PADDING = 10;
const getTableHeight = t => HEADER_H + t.columns.length * COL_H + PADDING;
const getColY = (t, i) => t.y + HEADER_H + i * COL_H + COL_H / 2;
const findColIdx = (t, n) => t.columns.findIndex(c => c.name === n);

function TableCard({ table, onMouseDown, selected, onClick }) {
  const gc = GROUP_COLORS[table.group] || { accent: "#78909c" };
  const h = getTableHeight(table);
  return (
    <g transform={`translate(${table.x},${table.y})`} onMouseDown={e => onMouseDown(e, table.id)} onClick={() => onClick(table.id)} style={{ cursor: "grab" }}>
      <rect width={TABLE_W} height={h} rx={6} fill="#0d1117" stroke={selected ? gc.accent : "#30363d"} strokeWidth={selected ? 2.5 : 1.2} filter={selected ? `drop-shadow(0 0 8px ${gc.accent}50)` : "none"} />
      <rect width={TABLE_W} height={HEADER_H} rx={6} fill={gc.accent + "18"} />
      <rect y={HEADER_H - 1} width={TABLE_W} height={2} fill={gc.accent} opacity={0.5} />
      <text x={12} y={21} fontFamily="monospace" fontSize={13} fontWeight={700} fill={gc.accent}>{table.name}</text>
      <text x={TABLE_W - 8} y={21} fontFamily="monospace" fontSize={9} fill={gc.accent} opacity={0.45} textAnchor="end">{table.group}</text>
      {table.columns.map((col, i) => {
        const cy = HEADER_H + i * COL_H;
        return (
          <g key={col.name}>
            <rect x={0} y={cy} width={TABLE_W} height={COL_H} fill={i % 2 === 0 ? "transparent" : "#ffffff04"} />
            <text x={12} y={cy + 14} fontFamily="monospace" fontSize={10.5} fill={col.pk ? "#fdd835" : col.fk ? "#4fc3f7" : "#c9d1d9"}>
              {col.pk ? "🔑 " : col.fk ? "🔗 " : "   "}{col.name}
            </text>
            <text x={TABLE_W - 8} y={cy + 14} fontFamily="monospace" fontSize={9} fill="#8b949e" textAnchor="end" opacity={0.7}>
              {col.type}{col.nullable ? "?" : ""}{col.unique ? " UQ" : ""}
            </text>
          </g>
        );
      })}
    </g>
  );
}

function RelLine({ rel, tables }) {
  const fT = tables.find(t => t.id === rel.from);
  const tT = tables.find(t => t.id === rel.to);
  if (!fT || !tT) return null;
  const fi = findColIdx(fT, rel.fromCol), ti = findColIdx(tT, rel.toCol);
  if (fi < 0 || ti < 0) return null;
  const fy = getColY(fT, fi), ty = getColY(tT, ti);
  let fx, tx;
  if (fT.x + TABLE_W <= tT.x) { fx = fT.x + TABLE_W; tx = tT.x; }
  else if (tT.x + TABLE_W <= fT.x) { fx = fT.x; tx = tT.x + TABLE_W; }
  else { fx = fT.x + TABLE_W; tx = tT.x; }
  const dx = tx - fx;
  const path = `M${fx},${fy} C${fx + dx * 0.45},${fy} ${fx + dx * 0.55},${ty} ${tx},${ty}`;
  const color = (GROUP_COLORS[fT.group] || { accent: "#555" }).accent;
  return (
    <g>
      <path d={path} fill="none" stroke={color} strokeWidth={1.2} opacity={0.3} />
      <circle cx={fx} cy={fy} r={3} fill={color} opacity={0.55} />
      {rel.type === "N:1" ? (
        <g>
          <line x1={tx - 8} y1={ty - 5} x2={tx} y2={ty} stroke={color} strokeWidth={1.5} opacity={0.55} />
          <line x1={tx - 8} y1={ty + 5} x2={tx} y2={ty} stroke={color} strokeWidth={1.5} opacity={0.55} />
        </g>
      ) : (
        <circle cx={tx} cy={ty} r={3} fill={color} opacity={0.55} />
      )}
    </g>
  );
}

function FlowDiagram({ flow }) {
  const BOX_W = 220, BOX_H = 42, GAP = 24, BW = 148, BH = 36, BRANCH_X = 130;
  const CX = BOX_W / 2 + BRANCH_X;
  const totalW = BOX_W + BRANCH_X * 2 + 20;

  let totalH = 20;
  for (const s of flow.steps) {
    totalH += s.branches ? BOX_H + GAP + 56 : BOX_H + GAP;
  }

  let ey = 20;
  const els = [];
  for (let i = 0; i < flow.steps.length; i++) {
    const s = flow.steps[i];
    if (!s.branches) {
      els.push(
        <g key={s.id}>
          {i > 0 && <line x1={CX} y1={ey - GAP} x2={CX} y2={ey} stroke={flow.color} strokeWidth={1.5} strokeDasharray="3,3" opacity={0.45} />}
          <rect x={CX - BOX_W / 2} y={ey} width={BOX_W} height={BOX_H} rx={7} fill={flow.color + "18"} stroke={flow.color} strokeWidth={1.4} />
          <text x={CX} y={ey + BOX_H / 2 + 5} textAnchor="middle" fontFamily="monospace" fontSize={11} fill="#c9d1d9">{s.text}</text>
        </g>
      );
      ey += BOX_H + GAP;
    } else {
      els.push(
        <g key={s.id}>
          <line x1={CX} y1={ey - GAP} x2={CX} y2={ey} stroke={flow.color} strokeWidth={1.5} opacity={0.45} />
          <polygon points={`${CX},${ey + 16} ${CX - 13},${ey} ${CX + 13},${ey}`} fill={flow.color} opacity={0.75} />
          {s.branches.map((b, bi) => {
            const bx = bi === 0 ? CX - BRANCH_X - BW / 2 : CX + BRANCH_X - BW / 2;
            const bcx = bx + BW / 2;
            return (
              <g key={bi}>
                <line x1={CX} y1={ey + 16} x2={bcx} y2={ey + 46} stroke={b.color} strokeWidth={1.4} opacity={0.7} />
                <rect x={bx} y={ey + 46} width={BW} height={BH} rx={5} fill={b.color + "20"} stroke={b.color} strokeWidth={1.2} />
                <text x={bcx} y={ey + 46 + BH / 2 + 5} textAnchor="middle" fontFamily="monospace" fontSize={10} fill="#c9d1d9">{b.label}</text>
              </g>
            );
          })}
        </g>
      );
      ey += BOX_H + GAP + 56;
    }
  }

  return (
    <div style={{ background: "#0d1117", border: `1px solid ${flow.color}40`, borderRadius: 10, padding: "14px 16px" }}>
      <div style={{ color: flow.color, fontFamily: "monospace", fontSize: 13, fontWeight: 700, marginBottom: 12, display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 8, height: 8, borderRadius: "50%", background: flow.color, boxShadow: `0 0 6px ${flow.color}` }} />
        {flow.label} Flow
      </div>
      <svg width={totalW} height={totalH} style={{ overflow: "visible" }}>{els}</svg>
    </div>
  );
}

const JOURNEY = [
  { icon: "🏢", title: "Onboarding", desc: "Vendors & clients register; admin verifies documents and approves them to go live." },
  { icon: "🔍", title: "Sourcing", desc: "A client needs parts — either posts a request for quotes, or buys directly from the catalog." },
  { icon: "⚖️", title: "Competition", desc: "Vendors compete with bids. The client compares offers and picks the best one." },
  { icon: "✅", title: "Approval", desc: "The purchase goes through the client's internal sign-off before it's final." },
  { icon: "💳", title: "Payment", desc: "Client pays securely. Platform takes its fee, the rest is settled to the vendor." },
  { icon: "🚚", title: "Delivery", desc: "The order is picked up, tracked, and delivered with photo proof of delivery." },
  { icon: "🧾", title: "Compliance", desc: "A tax-compliant (ZATCA) e-invoice is issued automatically for every order." },
];

const CAPABILITIES = [
  { area: "Vendor onboarding", color: "#f5a623", value: "Verify vendor licenses and documents before they can sell — keeps the marketplace trustworthy." },
  { area: "Client onboarding", color: "#4fc3f7", value: "Approve buying companies and set up their team with the right permissions." },
  { area: "Product catalog", color: "#66bb6a", value: "Vendors list parts with photos, prices, dimensions, and which vehicles they fit." },
  { area: "Bulk import", color: "#f472b6", value: "Vendors upload thousands of products at once via spreadsheet, with error reports." },
  { area: "Competitive bidding", color: "#ff7043", value: "Clients request quotes; vendors bid anonymously so pricing stays competitive." },
  { area: "Direct catalog buy", color: "#14b8a6", value: "For common parts, clients skip bidding and buy straight from the catalog via a cart." },
  { area: "Approval workflow", color: "#ab47bc", value: "Purchases route through internal sign-off based on the buyer's role." },
  { area: "Flexible delivery pricing", color: "#42a5f5", value: "Clients choose pickup (cheaper) or door delivery (vendor ships) per their needs." },
  { area: "Payments & payouts", color: "#fdd835", value: "Secure payment collection, automatic platform fee, and vendor settlement." },
  { area: "Delivery tracking", color: "#26c6da", value: "Live order status and tamper-proof proof of delivery with photo and signature." },
  { area: "Tax compliance", color: "#ef5350", value: "Automatic ZATCA-compliant e-invoicing for every transaction." },
  { area: "Returns & disputes", color: "#ec407a", value: "Clients can raise returns; admin mediates and processes refunds." },
];

const KEY_DECISIONS = [
  { title: "Anonymous bidding", q: "Vendors are hidden behind labels like 'Supplier A' during bidding.", why: "Keeps competition on price & quality, not brand name. Do we agree vendors should stay hidden until awarded?" },
  { title: "Two ways to buy", q: "Clients can either run a competitive bid OR buy directly from the catalog.", why: "Bidding suits big/rare orders; direct buy suits everyday parts. Is both needed at launch?" },
  { title: "Pickup vs door delivery", q: "Each product can be offered at a cheaper pickup price, a door-delivery price, or both.", why: "Gives clients a cost choice. Should every vendor be required to offer both?" },
  { title: "48-hour price hold", q: "When an item is added to the cart, its price is locked for 48 hours.", why: "Protects clients from sudden price changes. Is 48 hours the right window?" },
  { title: "Internal approvals", q: "Even direct purchases need internal sign-off before they're final.", why: "Adds financial control. Should small purchases be allowed to skip approval?" },
  { title: "Vendor verification", q: "Vendors must upload trade licenses & tax docs, verified by admin before selling.", why: "Builds buyer trust but slows onboarding. Is manual admin review right, or should we automate parts of it?" },
  { title: "Product quality gate", q: "New products are checked by admin before going live in the catalog.", why: "Protects catalog quality but adds a bottleneck. Should trusted vendors be allowed to publish instantly?" },
  { title: "Escalation path", q: "If an approver is unsure, the purchase escalates to an escalation manager.", why: "Adds a safety valve for big decisions. Do we need a dedicated escalation role, or just a higher-level approver?" },
  { title: "Platform fee model", q: "The platform takes a percentage fee from each order before paying the vendor.", why: "This is the revenue model. Is a percentage right, or should it be a flat fee, tiered, or subscription-based?" },
  { title: "Vendor payout timing", q: "Vendors are paid only after the order is delivered, on a set settlement date.", why: "Protects clients but delays vendor cash flow. What settlement window keeps vendors happy without adding risk?" },
  { title: "Return eligibility", q: "Clients can request returns with a reason and photo evidence; admin mediates disputes.", why: "Fair to buyers but vendors may push back. Should there be a return window limit or restocking fees?" },
  { title: "Bilingual platform", q: "Everything is available in both Arabic and English.", why: "Essential for the market. Are there other languages or regional needs we should plan for?" },
];

function BusinessView() {
  return (
    <div style={{ flex: 1, overflowY: "auto", padding: "28px 32px", background: "#0d1117" }}>
      <div style={{ maxWidth: 1100, margin: "0 auto" }}>
        {/* Intro */}
        <div style={{ marginBottom: 28 }}>
          <h1 style={{ color: "#f0f6fc", fontSize: 22, fontWeight: 700, margin: "0 0 6px" }}>Partek — How It Works</h1>
          <p style={{ color: "#8b949e", fontSize: 13, margin: 0, lineHeight: 1.6, maxWidth: 720 }}>
            A B2B marketplace connecting auto-parts vendors with business buyers. Below is the end-to-end journey,
            what the platform does, and the key business decisions we'd love your feedback on.
          </p>
        </div>

        {/* Journey Map */}
        <div style={{ color: "#c9d1d9", fontSize: 11, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 14 }}>The Journey, Start to Finish</div>
        <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 36, alignItems: "stretch" }}>
          {JOURNEY.map((s, i) => (
            <div key={i} style={{ display: "flex", alignItems: "stretch", gap: 10 }}>
              <div style={{ flex: "0 0 200px", width: 200, background: "#161b22", border: "1px solid #21262d", borderRadius: 10, padding: "14px 16px" }}>
                <div style={{ fontSize: 22, marginBottom: 8 }}>{s.icon}</div>
                <div style={{ color: "#f0f6fc", fontSize: 14, fontWeight: 700, marginBottom: 5 }}>{i + 1}. {s.title}</div>
                <div style={{ color: "#8b949e", fontSize: 12, lineHeight: 1.5 }}>{s.desc}</div>
              </div>
              {i < JOURNEY.length - 1 && (
                <div style={{ display: "flex", alignItems: "center", color: "#484f58", fontSize: 18 }}>→</div>
              )}
            </div>
          ))}
        </div>

        {/* Capabilities */}
        <div style={{ color: "#c9d1d9", fontSize: 11, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 14 }}>What the Platform Does</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: 12, marginBottom: 36 }}>
          {CAPABILITIES.map((c, i) => (
            <div key={i} style={{ background: "#161b22", border: "1px solid #21262d", borderLeft: `3px solid ${c.color}`, borderRadius: 8, padding: "12px 14px" }}>
              <div style={{ color: c.color, fontSize: 13, fontWeight: 700, marginBottom: 5 }}>{c.area}</div>
              <div style={{ color: "#8b949e", fontSize: 12, lineHeight: 1.5 }}>{c.value}</div>
            </div>
          ))}
        </div>

        {/* Key Decisions */}
        <div style={{ color: "#c9d1d9", fontSize: 11, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 6 }}>Key Decisions — We Want Your Feedback</div>
        <p style={{ color: "#8b949e", fontSize: 12, margin: "0 0 14px" }}>These are choices we've made. Each one is a place where your input matters most.</p>
        <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 20 }}>
          {KEY_DECISIONS.map((d, i) => (
            <div key={i} style={{ background: "#161b22", border: "1px solid #30363d", borderRadius: 10, padding: "14px 18px" }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 6 }}>
                <span style={{ background: "#e9456020", color: "#e94560", fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>Decision {i + 1}</span>
                <span style={{ color: "#f0f6fc", fontSize: 14, fontWeight: 700 }}>{d.title}</span>
              </div>
              <div style={{ color: "#c9d1d9", fontSize: 13, marginBottom: 6, lineHeight: 1.5 }}>{d.q}</div>
              <div style={{ color: "#8b949e", fontSize: 12, lineHeight: 1.5, fontStyle: "italic" }}>💬 {d.why}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [unlocked, setUnlocked] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState(false);
  const ACCESS_CODE = "PARTEK@2026";

  const tryUnlock = () => {
    if (codeInput === ACCESS_CODE) {
      setUnlocked(true);
      setCodeError(false);
    } else {
      setCodeError(true);
    }
  };

  const [view, setView] = useState("business");
  const [tables, setTables] = useState(TABLES);
  const [scale, setScale] = useState(0.45);
  const [pan, setPan] = useState({ x: 20, y: 20 });
  const [dragging, setDragging] = useState(null);
  const [panning, setPanning] = useState(false);
  const [panStart, setPanStart] = useState(null);
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState("");
  const [activeGroup, setActiveGroup] = useState(null);
  const svgRef = useRef(null);

  const groups = [...new Set(TABLES.map(t => t.group))];
  const selectedTable = tables.find(t => t.id === selected);
  const selectedRels = selected ? RELATIONSHIPS.filter(r => r.from === selected || r.to === selected) : [];
  const filteredHighlight = search.trim()
    ? tables.filter(t => t.name.toLowerCase().includes(search.toLowerCase()) || t.columns.some(c => c.name.toLowerCase().includes(search.toLowerCase()))).map(t => t.id)
    : null;

  const handleWheel = useCallback(e => {
    e.preventDefault();
    setScale(s => Math.max(0.12, Math.min(2.5, s * (e.deltaY > 0 ? 0.92 : 1.08))));
  }, []);

  useEffect(() => {
    const s = svgRef.current;
    if (!s) return;
    s.addEventListener("wheel", handleWheel, { passive: false });
    return () => s.removeEventListener("wheel", handleWheel);
  }, [handleWheel]);

  const onTableMouseDown = useCallback((e, id) => {
    e.stopPropagation();
    setDragging({ id, sx: e.clientX, sy: e.clientY });
  }, []);

  const onBgMouseDown = useCallback(e => {
    setPanning(true);
    setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    setSelected(null);
  }, [pan]);

  const onMouseMove = useCallback(e => {
    if (dragging) {
      const dx = (e.clientX - dragging.sx) / scale;
      const dy = (e.clientY - dragging.sy) / scale;
      setTables(prev => prev.map(t => t.id === dragging.id ? { ...t, x: t.x + dx, y: t.y + dy } : t));
      setDragging(d => ({ ...d, sx: e.clientX, sy: e.clientY }));
    }
    if (panning && panStart) setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
  }, [dragging, panning, panStart, scale]);

  const onMouseUp = useCallback(() => {
    setDragging(null);
    setPanning(false);
    setPanStart(null);
  }, []);

  if (!unlocked) {
    return (
      <div style={{ width: "100%", height: "100vh", background: "#0d1117", fontFamily: "monospace", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ width: 340, background: "#161b22", border: "1px solid #30363d", borderRadius: 12, padding: "32px 28px", textAlign: "center" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, marginBottom: 6 }}>
            <div style={{ width: 9, height: 9, borderRadius: "50%", background: "#e94560", boxShadow: "0 0 8px #e9456080" }} />
            <span style={{ color: "#f0f6fc", fontSize: 18, fontWeight: 700, letterSpacing: 2 }}>PARTEK</span>
          </div>
          <div style={{ color: "#8b949e", fontSize: 12, marginBottom: 24 }}>Database Design — Protected</div>
          <div style={{ color: "#c9d1d9", fontSize: 13, marginBottom: 14 }}>🔒 Enter access code to continue</div>
          <input
            type="password"
            value={codeInput}
            onChange={e => { setCodeInput(e.target.value); setCodeError(false); }}
            onKeyDown={e => { if (e.key === "Enter") tryUnlock(); }}
            placeholder="Access code"
            autoFocus
            style={{ width: "100%", boxSizing: "border-box", background: "#0d1117", border: `1px solid ${codeError ? "#e94560" : "#30363d"}`, borderRadius: 6, padding: "10px 12px", color: "#c9d1d9", fontSize: 13, fontFamily: "monospace", outline: "none", marginBottom: 12 }}
          />
          {codeError && <div style={{ color: "#e94560", fontSize: 11, marginBottom: 12 }}>Incorrect code. Please try again.</div>}
          <button
            onClick={tryUnlock}
            style={{ width: "100%", background: "#e94560", border: "none", borderRadius: 6, padding: "10px", color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "monospace" }}
          >
            Unlock
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height: "100vh", background: "#0d1117", fontFamily: "monospace", display: "flex", flexDirection: "column", overflow: "hidden" }}>
      {/* Header */}
      <div style={{ borderBottom: "1px solid #21262d", padding: "10px 20px", display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", zIndex: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: "#e94560", boxShadow: "0 0 8px #e9456080" }} />
          <span style={{ color: "#f0f6fc", fontSize: 15, fontWeight: 700, letterSpacing: 1 }}>PARTEK</span>
          <span style={{ color: "#8b949e", fontSize: 11 }}>v2 — Database Design</span>
        </div>
        <div style={{ display: "flex", gap: 4, marginLeft: 16, background: "#161b22", borderRadius: 6, padding: 3, border: "1px solid #21262d" }}>
          {[["business", "Business View"], ["flows", "User Flows"], ["er", "ER Diagram"]].map(([v, label]) => (
            <button key={v} onClick={() => setView(v)} style={{ background: view === v ? "#21262d" : "transparent", border: "none", color: view === v ? "#f0f6fc" : "#8b949e", borderRadius: 4, padding: "4px 14px", cursor: "pointer", fontSize: 11, fontFamily: "monospace" }}>
              {label}
            </button>
          ))}
        </div>
        {view === "er" && (
          <div style={{ display: "flex", gap: 12, alignItems: "center", marginLeft: "auto" }}>
            <div style={{ background: "#161b22", border: "1px solid #30363d", borderRadius: 6, padding: "4px 10px", display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ color: "#8b949e", fontSize: 11 }}>⌕</span>
              <input type="text" placeholder="Search tables / columns..." value={search} onChange={e => setSearch(e.target.value)}
                style={{ background: "transparent", border: "none", outline: "none", color: "#c9d1d9", fontSize: 11, width: 180, fontFamily: "monospace" }} />
            </div>
            <span style={{ color: "#8b949e", fontSize: 11 }}>
              <span style={{ color: "#fdd835" }}>{tables.length}</span> tables · <span style={{ color: "#4fc3f7" }}>{tables.reduce((s, t) => s + t.columns.length, 0)}</span> cols · <span style={{ color: "#66bb6a" }}>{RELATIONSHIPS.length}</span> rels
            </span>
          </div>
        )}
      </div>

      {view === "business" ? (
        <BusinessView />
      ) : view === "flows" ? (
        <div style={{ flex: 1, overflowY: "auto", padding: 24, display: "flex", flexWrap: "wrap", gap: 24, alignItems: "flex-start" }}>
          {FLOWS.map(f => <FlowDiagram key={f.id} flow={f} />)}
        </div>
      ) : (
        <div style={{ display: "flex", flex: 1, overflow: "hidden" }}>
          {/* Sidebar */}
          <div style={{ width: 200, borderRight: "1px solid #21262d", overflowY: "auto", padding: "10px 0", background: "#0d1117", flexShrink: 0 }}>
            <div style={{ padding: "4px 14px 8px", color: "#8b949e", fontSize: 10, textTransform: "uppercase", letterSpacing: 1.5 }}>Domains</div>
            {groups.map(g => {
              const gc = GROUP_COLORS[g] || { accent: "#78909c" };
              const count = tables.filter(t => t.group === g).length;
              const isActive = activeGroup === g;
              return (
                <div key={g} onClick={() => setActiveGroup(isActive ? null : g)} style={{ padding: "5px 14px", cursor: "pointer", display: "flex", alignItems: "center", gap: 8, background: isActive ? gc.accent + "12" : "transparent", borderLeft: `3px solid ${isActive ? gc.accent : "transparent"}` }}>
                  <div style={{ width: 7, height: 7, borderRadius: 2, background: gc.accent, opacity: isActive ? 1 : 0.5 }} />
                  <span style={{ color: isActive ? gc.accent : "#8b949e", fontSize: 10, flex: 1 }}>{g}</span>
                  <span style={{ color: "#484f58", fontSize: 9 }}>{count}</span>
                </div>
              );
            })}
            {activeGroup && (
              <div style={{ padding: "8px 14px 4px", borderTop: "1px solid #21262d", marginTop: 8 }}>
                {tables.filter(t => t.group === activeGroup).map(t => (
                  <div key={t.id} onClick={() => setSelected(t.id)} style={{ padding: "3px 8px", cursor: "pointer", borderRadius: 4, color: selected === t.id ? (GROUP_COLORS[t.group]?.accent || "#c9d1d9") : "#c9d1d9", background: selected === t.id ? ((GROUP_COLORS[t.group]?.accent || "#fff") + "15") : "transparent", fontSize: 10, marginBottom: 2 }}>
                    {t.name}
                  </div>
                ))}
              </div>
            )}
            <div style={{ padding: "10px 14px", borderTop: "1px solid #21262d", marginTop: 8 }}>
              <div style={{ color: "#8b949e", fontSize: 10, textTransform: "uppercase", letterSpacing: 1.5, marginBottom: 6 }}>Legend</div>
              <div style={{ fontSize: 10, color: "#8b949e", lineHeight: 2 }}>🔑 Primary Key<br />🔗 Foreign Key<br /><span style={{ color: "#484f58" }}>UQ</span> Unique<br /><span style={{ color: "#484f58" }}>?</span> Nullable</div>
              <div style={{ display: "flex", gap: 5, marginTop: 10 }}>
                <button onClick={() => setScale(s => Math.min(2.5, s * 1.2))} style={{ background: "#161b22", border: "1px solid #30363d", color: "#c9d1d9", borderRadius: 4, padding: "2px 8px", cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>+</button>
                <button onClick={() => setScale(s => Math.max(0.12, s * 0.83))} style={{ background: "#161b22", border: "1px solid #30363d", color: "#c9d1d9", borderRadius: 4, padding: "2px 8px", cursor: "pointer", fontSize: 12, fontFamily: "monospace" }}>−</button>
                <button onClick={() => { setScale(0.45); setPan({ x: 20, y: 20 }); }} style={{ background: "#161b22", border: "1px solid #30363d", color: "#c9d1d9", borderRadius: 4, padding: "2px 8px", cursor: "pointer", fontSize: 9, fontFamily: "monospace" }}>Reset</button>
              </div>
            </div>
          </div>

          {/* Canvas */}
          <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
            <svg ref={svgRef} width="100%" height="100%"
              style={{ cursor: panning ? "grabbing" : "default", background: "#0d1117" }}
              onMouseDown={onBgMouseDown} onMouseMove={onMouseMove} onMouseUp={onMouseUp} onMouseLeave={onMouseUp}>
              <defs>
                <pattern id="grid" width={40} height={40} patternUnits="userSpaceOnUse" patternTransform={`translate(${pan.x},${pan.y}) scale(${scale})`}>
                  <circle cx={20} cy={20} r={0.5} fill="#21262d" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#grid)" />
              <g transform={`translate(${pan.x},${pan.y}) scale(${scale})`}>
                {RELATIONSHIPS.map((r, i) => <RelLine key={i} rel={r} tables={tables} />)}
                {tables.map(t => (
                  <TableCard key={t.id} table={t} onMouseDown={onTableMouseDown}
                    selected={selected === t.id || (filteredHighlight ? filteredHighlight.includes(t.id) : false)}
                    onClick={setSelected} />
                ))}
              </g>
            </svg>

            {selectedTable && (
              <div style={{ position: "absolute", top: 12, right: 12, width: 290, background: "#161b22", border: "1px solid #30363d", borderRadius: 8, padding: 14, maxHeight: "calc(100% - 24px)", overflowY: "auto", boxShadow: "0 8px 32px #00000060" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                  <span style={{ color: GROUP_COLORS[selectedTable.group]?.accent || "#c9d1d9", fontSize: 13, fontWeight: 700 }}>{selectedTable.name}</span>
                  <span onClick={() => setSelected(null)} style={{ color: "#8b949e", cursor: "pointer", fontSize: 16 }}>×</span>
                </div>
                <div style={{ color: "#8b949e", fontSize: 10, marginBottom: 10, textTransform: "uppercase", letterSpacing: 1 }}>{selectedTable.group} · {selectedTable.columns.length} cols</div>
                {selectedTable.columns.map(col => (
                  <div key={col.name} style={{ display: "flex", justifyContent: "space-between", padding: "3px 0", borderBottom: "1px solid #21262d" }}>
                    <span style={{ color: col.pk ? "#fdd835" : col.fk ? "#4fc3f7" : "#c9d1d9", fontSize: 10 }}>{col.pk ? "🔑 " : col.fk ? "🔗 " : ""}{col.name}</span>
                    <span style={{ color: "#484f58", fontSize: 9 }}>{col.type}{col.nullable ? "?" : ""}{col.unique ? " UQ" : ""}</span>
                  </div>
                ))}
                {selectedRels.length > 0 && (
                  <div style={{ marginTop: 10 }}>
                    <div style={{ color: "#8b949e", fontSize: 9, textTransform: "uppercase", letterSpacing: 1, marginBottom: 5 }}>Relations ({selectedRels.length})</div>
                    {selectedRels.map((r, i) => {
                      const isFrom = r.from === selected;
                      return (
                        <div key={i} style={{ fontSize: 9, color: "#8b949e", marginBottom: 3, padding: "2px 5px", background: "#0d1117", borderRadius: 3 }}>
                          <span style={{ color: "#c9d1d9" }}>{isFrom ? r.to : r.from}</span>
                          <span style={{ color: GROUP_COLORS[selectedTable.group]?.accent || "#4fc3f7", margin: "0 4px" }}>{r.type === "1:1" ? "1↔1" : isFrom ? "N→1" : "1→N"}</span>
                          <span style={{ color: "#484f58" }}>({isFrom ? r.toCol : r.fromCol})</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
            <div style={{ position: "absolute", bottom: 10, left: 10, color: "#484f58", fontSize: 10, background: "#161b22", padding: "2px 7px", borderRadius: 4, border: "1px solid #21262d" }}>
              {Math.round(scale * 100)}%
            </div>
          </div>
        </div>
      )}
    </div>
  );
}