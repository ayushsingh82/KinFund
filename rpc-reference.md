# Fiber RPC reference (channel, payment, invoice, graph, cch)

Source: https://www.fiber.world/docs/api-reference, read 2026-12-01. Targets fnn v0.10.1 (inferred from examples, since no page has a version label).

Real page paths (the `/node/channel`-style paths return 404):
- Channel: https://www.fiber.world/docs/api-reference/channels/channel
- Payment: https://www.fiber.world/docs/api-reference/payments/payment
- Invoice: https://www.fiber.world/docs/api-reference/payments/invoice
- Graph: https://www.fiber.world/docs/api-reference/network/graph
- CCH: https://www.fiber.world/docs/api-reference/cross-chain/cch
- Node group: `/node/info`, `/node/peer`, `/node/admin`

## General
- Endpoint: `POST http://<host>:<port>/` (example `http://127.0.0.1:8227`).
- Request shape: `{"jsonrpc":"2.0","method":"...","params":[{...}],"id":1}`. Params is a **one-element array holding the params object**. No-arg methods use `[]`.
- Auth: `Authorization: Bearer <biscuit>`. Error `-32999 Unauthorized`. A disabled module returns "Method not found".
- Permissions: `send_payment` needs `write("payments")`, `node_info` needs `read("node")`, `backup` needs `write("node")`.
- Default modules: cch, channel, graph, info, invoice, payment, peer. Off by default: admin, pubsub, dev, prof.

## Units and formats
| Item | Format |
|---|---|
| Large numbers | Hex strings in examples (`"amount": "0x3e8"`). `node_info` says u64/u128 are serialized as hex. The channel, payment and invoice pages don't state the rule, so **test decimal vs hex on your node** |
| Amounts | Shannons for non-UDT (`send_payment`, `build_router`). `new_invoice` amount unit not stated |
| Invoice `expiry` | Seconds |
| Payment `timeout` | Seconds |
| TLC expiry deltas | **Milliseconds** (`tlc_expiry_delta`, `final_expiry_delta`, `final_tlc_expiry_delta`, `tlc_expiry_limit`) |
| `commitment_delay_epoch` | 1 epoch = 4 hours (default) |
| Payment `created_at` | ms since epoch |
| Close `fee_rate` | Default 1000 shannons/KW |

Inconsistencies in the docs:
- `open_channel` uses `tlc_min_value`, but `update_channel` uses `tlc_minimum_value`.
- `open_channel` defaults `tlc_expiry_delta` to 4 hours, `accept_channel` to 1 day.

## Channel module
| Method | Params | Returns |
|---|---|---|
| `open_channel` | `pubkey` (required, peer must be connected), `funding_amount` (required), `public` (default true), `one_way` (default false), `funding_udt_type_script`, `shutdown_script`, `commitment_delay_epoch`, `commitment_fee_rate`, `funding_fee_rate`, `tlc_expiry_delta`, `tlc_min_value`, `tlc_fee_proportional_millionths` (default 1000 = 0.1%), `max_tlc_value_in_flight`, `max_tlc_number_in_flight` (default 125) | `temporary_channel_id` |
| `accept_channel` | `temporary_channel_id`, `funding_amount` (both required), `shutdown_script`, `max_tlc_value_in_flight`, `max_tlc_number_in_flight`, `tlc_min_value`, `tlc_fee_proportional_millionths`, `tlc_expiry_delta` | `channel_id` (final, differs from the temporary one) |
| `abandon_channel` | `channel_id`. Only for channels not Ready or Closed | none |
| `list_channels` | `pubkey`, `include_closed` (default false), `only_pending` (default false, exclusive with `include_closed`) | `channels` |
| `shutdown_channel` | `channel_id` (required), `close_script`, `fee_rate`, `force` (default false) | none |
| `update_channel` | `channel_id` (required), `enabled`, `tlc_expiry_delta`, `tlc_minimum_value`, `tlc_fee_proportional_millionths` | none |
| `open_channel_with_external_funding` | As `open_channel`, but `shutdown_script` and `funding_lock_script` are **required**. Optional `funding_lock_script_cell_deps` | `channel_id`, `unsigned_funding_tx` |
| `submit_signed_funding_tx` | `channel_id`, `signed_funding_tx` (tx must not change structurally) | `channel_id`, `funding_tx_hash` |

Not updatable after open: `max_tlc_value_in_flight`, `max_tlc_number_in_flight`.

## Payment module
| Method | Params | Returns |
|---|---|---|
| `send_payment` | All optional: `target_pubkey`, `amount`, `payment_hash`, `final_tlc_expiry_delta`, `tlc_expiry_limit`, `invoice`, `timeout`, `max_fee_amount`, `max_fee_rate` (default 5 per thousand), `max_parts` (MPP), `trampoline_hops`, `keysend`, `udt_type_script`, `allow_self_payment` (default false), `custom_records`, `hop_hints`, `dry_run` (default false) | `payment_hash`, `payment_preimage`, `status`, `created_at`, `last_updated_at`, `failed_error`, `fee`, `custom_records` |
| `get_payment` | `payment_hash` (required) | Same fields |
| `build_router` | `hops_info` (required, each is pubkey plus optional channel outpoint), `amount`, `udt_type_script`, `final_tlc_expiry_delta` | `router_hops` |
| `send_payment_with_router` | `router` (required), `payment_hash`, `invoice`, `custom_records` (max 2048 bytes total), `keysend`, `udt_type_script`, `dry_run` | Same as `send_payment` |
| `list_payments` | `status`, `limit` (default 15), `after` (cursor) | `payments`, `last_cursor` |

Notes:
- With `keysend: true` and no `payment_hash`, a random hash is generated.
- If an `invoice` is passed, its amount and hash are used when you leave them unset.
- `dry_run: true` checks the route and fee only.
- `custom_records` example: `{"0x1": "0x01020304"}`. This is handy for attaching order IDs.

## Invoice module (hold invoices live here)
| Method | Params | Returns |
|---|---|---|
| `new_invoice` | `amount` (required), `currency` (required), `description`, `payment_preimage`, `payment_hash`, `expiry` (seconds), `fallback_address`, `final_expiry_delta` (ms), `udt_type_script`, `hash_algorithm`, `allow_mpp`, `allow_trampoline_routing` | `invoice_address`, `invoice` |
| `parse_invoice` | `invoice` (required) | `invoice` |
| `get_invoice` | `payment_hash` (required) | `invoice_address`, `invoice`, `status` |
| `cancel_invoice` | `payment_hash` (required). Works on Open, Received or Expired invoices. Cancelling a received hold invoice rejects its held TLCs | `invoice_address`, `invoice`, `status` |
| `settle_invoice` | `payment_hash`, `payment_preimage` (both required) | `{}` |

**Hold invoice flow** (no special method):
1. `new_invoice` with `payment_hash` and **no** `payment_preimage`. The payer's TLC is accepted and held.
2. Release with `settle_invoice` once you have the preimage, or refuse with `cancel_invoice`.

Set either `payment_preimage` or `payment_hash`, never both. In v0.10.1, `final_expiry_delta` must be between 9,600,000 ms (160 min) and 14 days. Default is the minimum.

## Graph module
| Method | Params | Returns |
|---|---|---|
| `graph_nodes` | `limit`, `after` | `nodes`, `last_cursor` |
| `graph_channels` | `limit`, `after` | `channels`, `last_cursor` |

## CCH module (cross-chain hub demo)
| Method | Params | Returns |
|---|---|---|
| `send_btc` | `btc_pay_req`, `currency` (both required) | `timestamp`, `expiry_delta_seconds`, `wrapped_btc_type_script`, `incoming_invoice`, `outgoing_pay_req`, `payment_hash`, `amount_sats`, `fee_sats`, `status` |
| `receive_btc` | `fiber_pay_req` (required) | Same |
| `get_cch_order` | `payment_hash` (required) | Same |

## Node group (for context)
- `node_info`: no params. Returns `version`, `pubkey`, `addresses`, `channel_count`, `peers_count`, `udt_cfg_infos` and more.
- `connect_peer`: `address` or `pubkey`, optional `save`, `addr_type`.
- `disconnect_peer`, `list_peers`.
- `backup` (admin module, needs auth).

## Example from the overview
```
curl -X POST http://127.0.0.1:8227 -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"send_payment","params":[{"target_pubkey":"<pubkey>","amount":"0x3e8","keysend":true}],"id":1}'
```

## Not found
- Per-method error codes (only `-32999 Unauthorized` and "Method not found").
- JSON examples for channel, invoice, graph and cch methods.
- The Types page: values of `PaymentStatus`, `CkbInvoiceStatus`, `Currency`, `HashAlgorithm`, `CchOrderStatus`, and the `Channel` and `CkbInvoice` structures.
- Dev, watchtower and pubsub pages.
- Whether `amount` in `new_invoice` is in shannons.
