# Ví dụ: Single Decision Table — Customer Risk Approval

## Yêu cầu người dùng

> "Tạo bảng quyết định phê duyệt rủi ro khách hàng: VIP với amount ≤ 100M thì phê duyệt, STANDARD ≤ 50M thì phê duyệt, còn lại từ chối."

## Bước 1 — AI tạo Simple DMN Structure

File: `out/dmn.simple.yaml`

```yaml
name: Customer Risk Approval
namespace: https://example.local/dmn/customer-risk
feelDialect: camunda-like

decisions:
  D1_RISK_CHECK:
    name: Risk Check
    hitPolicy: FIRST
    inputs:
      - customerType: customerType:string
      - amount: amount:number
    outputs:
      - resultCode:string
      - reason:string
    rules:
      - id: R1
        when:
          customerType: '"VIP"'
          amount: '<= 100000000'
        then:
          resultCode: '"FINAL"'
          reason: '"VIP approved"'
      - id: R2
        when:
          customerType: '"STANDARD"'
          amount: '<= 50000000'
        then:
          resultCode: '"FINAL"'
          reason: '"Standard approved"'
      - id: R3
        when:
          customerType: '-'
          amount: '> 100000000'
        then:
          resultCode: '"REJECT"'
          reason: '"Exceeds limit"'
```

## Bước 2–8 — Chạy pipeline

```bash
dmn-builder normalize out/dmn.simple.yaml --out out/dmn-ir.json
dmn-builder validate-ir out/dmn-ir.json
dmn-builder generate-xml out/dmn-ir.json --out out/generated.dmn
dmn-builder roundtrip-xml out/generated.dmn
dmn-builder preview-md out/dmn-ir.json --out out/preview.md
```

## Kết quả tạo DMN

**Model**: Customer Risk Approval
**Namespace**: https://example.local/dmn/customer-risk

### Files đã tạo
- `out/dmn.simple.yaml` — cấu trúc đơn giản
- `out/dmn-ir.json` — DMN IR đã chuẩn hóa
- `out/generated.dmn` — DMN XML
- `out/preview.md` — bảng markdown

### Validation

| Bước | Kết quả |
|---|---|
| IR Schema | PASS |
| Graph | PASS |
| FEEL | PASS |
| XML Roundtrip | PASS |
| dmn-js render | MANUAL |

### Giả định
- `customerType` là string với giá trị `"VIP"` hoặc `"STANDARD"`
- `amount` là số nguyên (VND)

### Cảnh báo
- Không có cảnh báo

### Cách kiểm tra trong dmn-js
1. Mở https://demo.bpmn.io/dmn
2. Kéo thả `out/generated.dmn`
3. Kiểm tra DRD hiển thị 1 decision table
