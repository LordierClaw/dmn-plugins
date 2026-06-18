# DMN Preview: Freight FEEL Demo

> Namespace: `https://example.local/dmn/feel-heavy`

## Decision Graph

**Root decisions**: D_FREIGHT_CHECK

---

## Decision: Freight Check

| Property | Value |
|---|---|
| Key | `D_FREIGHT_CHECK` |
| Hit Policy | FIRST |
| Type | decisionTable |

| **tags** (`tags`:list) | **items** (`items`:list) | **customerName** (`customerName`:string) | **totalWeight** (`totalWeight`:number) | **resultCode** (:string) | **reason** (:string) |
| --- | --- | --- | --- | --- | --- |
| `list contains(tags, "fragile")` | `-` | `-` | `-` | `"SPECIAL_HANDLING"` | `"Có hàng dễ vỡ — cần đóng gói đặc biệt"` | <!-- Has fragile items — special handling (some/satisfies L3) -->
| `-` | `every item in items satisfies item.weight > 5` | `-` | `-` | `"FREIGHT_SURCHARGE"` | `"Toàn bộ hàng nặng — phụ thu phí vận chuyển"` | <!-- All items heavy — freight surcharge (every/satisfies L3) -->
| `-` | `some item in items satisfies item.type = "fragile"` | `-` | `-` | `"SPECIAL_HANDLING"` | `"Có item dễ vỡ trong danh sách"` | <!-- Some fragile items in list (some/satisfies L3) -->
| `-` | `-` | `customerName != null and customerName != ""` | `> 0` | `"STANDARD"` | `"Vận chuyển tiêu chuẩn"` | <!-- Customer name not null and not blank -->
| `-` | `-` | `-` | `[50..500]` | `"OVERWEIGHT_CHECK"` | `"Cần xác nhận tải trọng"` | <!-- Heavy total weight range check -->
| `-` | `count(items) > 0` | `-` | `-` | `"HAS_ITEMS"` | `"Đơn hàng có ít nhất 1 sản phẩm"` | <!-- count() of items > 0 (L2) -->
