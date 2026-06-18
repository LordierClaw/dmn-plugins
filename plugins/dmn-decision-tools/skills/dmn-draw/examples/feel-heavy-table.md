# Ví dụ: FEEL-heavy Table — Hàng dễ vỡ và tải trọng

## Yêu cầu người dùng

> "Tạo DMN kiểm tra đơn hàng: nếu tags có 'fragile' thì đặc biệt, nếu toàn bộ items nặng thì phụ thu, nếu một số items dễ vỡ thì đặc biệt, còn lại là tiêu chuẩn."

## Các FEEL pattern L2–L3 được dùng

| Pattern | Cấp độ | Trạng thái engine |
|---|---|---|
| `list contains(tags, "fragile")` | L2 | supported |
| `every item in items satisfies item.weight > 5` | L3 | supported |
| `some item in items satisfies item.type = "fragile"` | L3 | supported |
| `count(items) > 0` | L2 | supported |
| `[50..500]` (range) | L1 | supported |

## Simple DMN Structure (snippet)

```yaml
rules:
  - id: R1
    when:
      tags: 'list contains(tags, "fragile")'
    then:
      resultCode: '"SPECIAL_HANDLING"'
      reason: '"Có hàng dễ vỡ"'

  - id: R2
    when:
      items: 'every item in items satisfies item.weight > 5'
    then:
      resultCode: '"FREIGHT_SURCHARGE"'
      reason: '"Toàn bộ hàng nặng"'
```

## Kết quả tạo DMN

### Validation

| Bước | Kết quả |
|---|---|
| IR Schema | PASS |
| FEEL | PASS (L2–L3 được xác nhận) |
| XML Roundtrip | PASS |

### Cảnh báo
- Không có cảnh báo — L2/L3 FEEL được custom engine hỗ trợ đầy đủ
