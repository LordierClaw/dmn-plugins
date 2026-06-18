# Ví dụ: Gather → Final Flow

## Yêu cầu người dùng

> "Vẽ giúp tôi DMN: nếu amount > 50tr và thiếu incomeInfo thì GATHER incomeInfo, nếu đủ thì qua bảng final decision..."

## Bước 1 — AI tạo Simple DMN Structure

File: `out/dmn.simple.yaml`

```yaml
name: Loan Approval
namespace: https://example.local/dmn/loan-approval
feelDialect: camunda-like
root: D1_CHECK_REQUIRED_DATA

decisions:
  D1_CHECK_REQUIRED_DATA:
    name: Check Required Data
    hitPolicy: FIRST
    inputs:
      - amount: amount:number
      - incomeInfo: additionalData.incomeInfo:context
    outputs:
      - resultCode:string
      - requiredData:list
      - nextDecision:string
      - reason:string
    rules:
      - id: R1
        when:
          amount: '> 50000000'
          incomeInfo: 'null'
        then:
          resultCode: '"GATHER"'
          requiredData: '["incomeInfo"]'
          nextDecision: '"D1_CHECK_REQUIRED_DATA"'
          reason: '"Cần thêm thông tin thu nhập cho khoản vay lớn"'
      - id: R2
        when:
          amount: '-'
          incomeInfo: '!= null'
        then:
          resultCode: '"FINAL_READY"'
          requiredData: '[]'
          nextDecision: '"D2_FINAL_DECISION"'
          reason: '"Đủ dữ liệu để xét duyệt"'

  D2_FINAL_DECISION:
    name: Final Decision
    hitPolicy: FIRST
    inputs:
      - amount: amount:number
      - riskScore: additionalData.riskScore:number
    outputs:
      - resultCode:string
      - reason:string
    rules:
      - id: R1
        when:
          amount: '<= 100000000'
          riskScore: '<= 70'
        then:
          resultCode: '"FINAL"'
          reason: '"Phê duyệt — rủi ro thấp"'
      - id: R2
        when:
          amount: '-'
          riskScore: '> 70'
        then:
          resultCode: '"REJECT"'
          reason: '"Từ chối — điểm rủi ro cao"'

graph:
  - D1_CHECK_REQUIRED_DATA -> D2_FINAL_DECISION: resultCode = "FINAL_READY"
```

## Kết quả tạo DMN

**Model**: Loan Approval

### Validation

| Bước | Kết quả |
|---|---|
| IR Schema | PASS |
| Graph | PASS |
| FEEL | PASS |
| XML Roundtrip | PASS |
| dmn-js render | MANUAL |

### Giả định
- `amount` là number (VND)
- `additionalData.incomeInfo` là context hoặc null khi chưa có
- `additionalData.riskScore` là number (0–100)

### Cảnh báo
- Không có cảnh báo
