# DMN Preview: Loan Approval

> Namespace: `https://example.local/dmn/loan-approval`

## Decision Graph

**Root decisions**: D1_CHECK_REQUIRED_DATA

**Flow edges**:
- `D1_CHECK_REQUIRED_DATA` → `D2_FINAL_DECISION` — when `resultCode = "FINAL_READY"`

---

## Decision: Check Required Data

| Property | Value |
|---|---|
| Key | `D1_CHECK_REQUIRED_DATA` |
| Hit Policy | FIRST |
| Type | decisionTable |

| **amount** (`amount`:number) | **incomeInfo** (`additionalData.incomeInfo`:context) | **resultCode** (:string) | **requiredData** (:list) | **nextDecision** (:string) | **reason** (:string) |
| --- | --- | --- | --- | --- | --- |
| `> 50000000` | `null` | `"GATHER"` | `["incomeInfo"]` | `"D1_CHECK_REQUIRED_DATA"` | `"Cần thêm thông tin thu nhập cho khoản vay lớn"` | <!-- Large amount but missing income info — gather -->
| `-` | `!= null` | `"FINAL_READY"` | `[]` | `"D2_FINAL_DECISION"` | `"Đủ dữ liệu để xét duyệt"` | <!-- Has income info — proceed to final -->

---

## Decision: Final Decision

| Property | Value |
|---|---|
| Key | `D2_FINAL_DECISION` |
| Hit Policy | FIRST |
| Type | decisionTable |

| **amount** (`amount`:number) | **riskScore** (`additionalData.riskScore`:number) | **resultCode** (:string) | **reason** (:string) |
| --- | --- | --- | --- |
| `<= 100000000` | `<= 70` | `"FINAL"` | `"Phê duyệt — rủi ro thấp"` | <!-- Low risk, within limit — approve -->
| `-` | `> 70` | `"REJECT"` | `"Từ chối — điểm rủi ro cao"` | <!-- High risk score — reject -->
| `> 100000000` | `-` | `"REJECT"` | `"Từ chối — vượt hạn mức tối đa"` | <!-- Amount exceeds limit — reject -->
