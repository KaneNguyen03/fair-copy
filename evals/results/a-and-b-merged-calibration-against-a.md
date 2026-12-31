# A and B merged, calibration against extractor A, calibration

Threshold 0.98. For each figure both readers print, the difference b − a in points with its 95% paired interval: the same documents, or for a party field the same parties, drawn for both readers 1,000 times from the seed of evals/src/intervals.ts. "No difference shown" where the interval holds nought; a figure too small to print for either reader is not compared, nor, where a reader gives no confidence, are the coverage, the error at the threshold and the two silent errors, which stand on confidences. A figure is worse beyond its half-width when it drops, or for an error rises, by more than half its interval's width: the plan's threshold 4. It makes the command exit 1 on five figures, named before the merge was scored on test, on our own papers: all values, the total, the cells of the lines, and the coverage together with the silent error. By source and by level of damage here; every slice in the JSON written with --out.

## calibration, all

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 60.0% | 60.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierTaxId | 99.2% | 100.0% | +0.8 (+0.0 to +2.7) | no difference shown |
| fields.supplierAddress | 42.8% | 43.4% | +0.6 (+0.0 to +1.8) | no difference shown |
| fields.buyerName | 75.8% | 76.4% | +0.6 (+0.0 to +1.8) | no difference shown |
| fields.buyerTaxId | 97.5% | 97.5% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerAddress | 69.3% | 70.2% | +0.9 (+0.0 to +3.3) | no difference shown |
| fields.series | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.number | 94.0% | 96.2% | +2.2 (+0.5 to +4.6) | b higher |
| fields.issueDate | 97.8% | 98.9% | +1.1 (+0.0 to +2.9) | no difference shown |
| fields.dueDate | 95.9% | 97.6% | +1.6 (+0.0 to +4.4) | no difference shown |
| fields.poNumber | 97.0% | 97.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 93.3% | 99.3% | +6.0 (+2.3 to +10.3) | b higher |
| fields.subtotal | 95.3% | 97.7% | +2.3 (+0.5 to +4.5) | b higher |
| fields.discount | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.taxRate | 99.1% | 100.0% | +0.9 (+0.0 to +3.0) | no difference shown |
| fields.tax | 96.5% | 96.5% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.serviceCharge | | | | not compared: too small to print |
| fields.total | 95.3% | 95.7% | +0.4 (+0.0 to +1.1) | no difference shown |
| fields.amountDue | 96.3% | 98.8% | +2.5 (+0.0 to +6.2) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 86.3% | 86.4% | +0.1 (+0.0 to +0.3) | no difference shown |
| fields.lineItems.quantity | 89.8% | 99.2% | +9.4 (+6.4 to +12.9) | b higher |
| fields.lineItems.unitPrice | 96.5% | 99.5% | +3.1 (+1.9 to +4.6) | b higher |
| fields.lineItems.discount | | | | not compared: too small to print |
| fields.lineItems.taxRate | 97.9% | 100.0% | +2.1 (+0.0 to +6.5) | no difference shown |
| fields.lineItems.amount | 97.2% | 99.6% | +2.4 (+1.3 to +3.7) | b higher |
| values | 91.2% | 94.3% | +3.1 (+2.1 to +4.3) | b higher |
| exact | 84.1% | 85.4% | +1.3 (+0.6 to +2.2) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 92.9% | 96.7% | +3.8 (+2.6 to +5.5) | b higher |
| whole | 29.7% | 4.7% | −25.0 (−30.3 to −19.3) | b lower, drops beyond its half-width |
| documentSilent | | | | not compared: a gives no confidence |

## calibration, level heavy

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 57.1% | 57.1% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierTaxId | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierAddress | 38.2% | 38.2% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerName | 69.4% | 72.2% | +2.8 (+0.0 to +6.7) | no difference shown |
| fields.buyerTaxId | 90.5% | 90.5% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerAddress | 68.8% | 71.9% | +3.1 (+0.0 to +13.6) | no difference shown |
| fields.series | | | | not compared: too small to print |
| fields.number | 83.7% | 90.7% | +7.0 (+0.0 to +15.9) | no difference shown |
| fields.issueDate | 94.9% | 97.4% | +2.6 (+0.0 to +7.9) | no difference shown |
| fields.dueDate | 83.3% | 87.5% | +4.2 (+0.0 to +14.3) | no difference shown |
| fields.poNumber | | | | not compared: too small to print |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 88.4% | 97.7% | +9.3 (+2.2 to +18.6) | b higher |
| fields.subtotal | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.tax | 95.1% | 95.1% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.total | 86.0% | 88.4% | +2.3 (+0.0 to +7.1) | no difference shown |
| fields.amountDue | 88.0% | 96.0% | +8.0 (+0.0 to +20.7) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 85.0% | 85.3% | +0.3 (+0.0 to +1.2) | no difference shown |
| fields.lineItems.quantity | 87.9% | 98.5% | +10.6 (+3.0 to +20.1) | b higher |
| fields.lineItems.unitPrice | 98.0% | 98.9% | +0.8 (+0.0 to +3.1) | no difference shown |
| fields.lineItems.taxRate | 92.9% | 100.0% | +7.1 (+0.0 to +24.5) | no difference shown |
| fields.lineItems.amount | 98.1% | 100.0% | +1.9 (+0.0 to +5.5) | no difference shown |
| values | 90.2% | 93.7% | +3.5 (+1.1 to +7.6) | b higher |
| exact | 89.7% | 93.0% | +3.3 (+1.0 to +7.5) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 92.4% | 96.3% | +3.9 (+0.9 to +8.8) | b higher |
| whole | 26.0% | 4.0% | −22.0 (−34.0 to −12.0) | b lower, drops beyond its half-width |
| documentSilent | | | | not compared: a gives no confidence |

## calibration, level light

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 61.7% | 61.7% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierTaxId | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierAddress | 41.7% | 41.7% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerName | 65.9% | 65.9% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerTaxId | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerAddress | 67.4% | 67.4% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.series | | | | not compared: too small to print |
| fields.number | 97.9% | 97.9% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.poNumber | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.subtotal | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.tax | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.total | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.amountDue | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 84.2% | 84.2% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.lineItems.quantity | 99.0% | 100.0% | +1.0 (+0.0 to +2.8) | no difference shown |
| fields.lineItems.unitPrice | 99.0% | 100.0% | +1.0 (+0.0 to +1.9) | no difference shown |
| fields.lineItems.taxRate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.lineItems.amount | 99.8% | 100.0% | +0.2 (+0.0 to +0.8) | no difference shown |
| values | 93.8% | 94.3% | +0.5 (+0.1 to +1.1) | b higher |
| exact | 93.6% | 94.0% | +0.4 (+0.0 to +1.0) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 95.8% | 96.3% | +0.5 (+0.1 to +1.1) | b higher |
| whole | 30.0% | 4.0% | −26.0 (−38.0 to −14.0) | b lower, drops beyond its half-width |

## calibration, level medium

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 41.3% | 41.3% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierTaxId | 97.8% | 100.0% | +2.2 (+0.0 to +8.7) | no difference shown |
| fields.supplierAddress | 19.5% | 22.0% | +2.4 (+0.0 to +7.5) | no difference shown |
| fields.buyerName | 69.8% | 69.8% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerTaxId | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerAddress | 71.8% | 71.8% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.series | | | | not compared: too small to print |
| fields.number | 93.8% | 95.8% | +2.1 (+0.0 to +6.5) | no difference shown |
| fields.issueDate | 95.5% | 97.7% | +2.3 (+0.0 to +7.1) | no difference shown |
| fields.dueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.poNumber | 95.5% | 95.5% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 91.3% | 100.0% | +8.7 (+2.1 to +17.8) | b higher |
| fields.subtotal | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | 97.6% | 100.0% | +2.4 (+0.0 to +7.9) | no difference shown |
| fields.tax | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.total | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.amountDue | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 89.6% | 89.6% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.lineItems.quantity | 97.7% | 99.8% | +2.1 (+0.5 to +4.3) | b higher |
| fields.lineItems.unitPrice | 99.3% | 99.8% | +0.5 (+0.0 to +1.7) | no difference shown |
| fields.lineItems.taxRate | | | | not compared: too small to print |
| fields.lineItems.amount | 99.1% | 100.0% | +0.9 (+0.0 to +2.7) | no difference shown |
| values | 93.8% | 94.8% | +0.9 (+0.2 to +1.9) | b higher |
| exact | 93.2% | 94.0% | +0.8 (+0.1 to +1.8) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 96.7% | 97.5% | +0.8 (+0.2 to +1.9) | b higher |
| whole | 8.0% | 0.0% | −8.0 (−16.0 to −2.0) | b lower, drops beyond its half-width |

## calibration, level none

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 78.0% | 78.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierTaxId | | | | not compared: too small to print |
| fields.supplierAddress | 69.8% | 69.8% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerName | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.number | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | 97.7% | 100.0% | +2.3 (+0.0 to +7.9) | no difference shown |
| fields.poNumber | | | | not compared: too small to print |
| fields.subtotal | 88.5% | 94.3% | +5.7 (+1.1 to +11.1) | b higher |
| fields.discount | | | | not compared: too small to print |
| fields.tax | 91.7% | 91.7% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.serviceCharge | | | | not compared: too small to print |
| fields.total | 94.9% | 94.9% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.lineItems.quantity | 58.6% | 97.6% | +39.0 (+29.7 to +48.0) | b higher |
| fields.lineItems.unitPrice | 40.0% | 98.0% | +58.0 (+40.8 to +76.9) | b higher |
| fields.lineItems.discount | | | | not compared: too small to print |
| fields.lineItems.amount | 86.8% | 97.3% | +10.5 (+5.1 to +16.5) | b higher |
| values | 81.3% | 94.5% | +13.2 (+9.9 to +16.8) | b higher |
| exact | 28.8% | 28.9% | +0.1 (+0.0 to +0.3) | no difference shown |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 69.2% | 96.9% | +27.7 (+21.5 to +34.0) | b higher |
| whole | 38.0% | 6.7% | −31.3 (−40.7 to −22.7) | b lower, drops beyond its half-width |

## calibration, source cord

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.subtotal | 85.1% | 92.5% | +7.5 (+1.6 to +14.1) | b higher |
| fields.discount | | | | not compared: too small to print |
| fields.tax | 89.4% | 89.4% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.serviceCharge | | | | not compared: too small to print |
| fields.total | 92.9% | 92.9% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.lineItems.quantity | 58.6% | 97.6% | +39.0 (+29.7 to +48.6) | b higher |
| fields.lineItems.unitPrice | 40.0% | 98.0% | +58.0 (+41.4 to +76.8) | b higher |
| fields.lineItems.discount | | | | not compared: too small to print |
| fields.lineItems.amount | 86.8% | 97.3% | +10.5 (+5.6 to +16.8) | b higher |
| values | 75.5% | 95.1% | +19.6 (+15.2 to +24.4) | b higher |
| exact | 0.0% | 0.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 69.2% | 96.9% | +27.7 (+21.5 to +34.7) | b higher |
| whole | 36.0% | 10.0% | −26.0 (−37.0 to −15.0) | b lower, drops beyond its half-width |

## calibration, source fatura

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 78.0% | 78.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierTaxId | | | | not compared: too small to print |
| fields.supplierAddress | 69.8% | 69.8% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerName | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.number | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | 97.7% | 100.0% | +2.3 (+0.0 to +7.1) | no difference shown |
| fields.poNumber | | | | not compared: too small to print |
| fields.subtotal | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.tax | | | | not compared: too small to print |
| fields.total | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| values | 93.0% | 93.3% | +0.3 (+0.0 to +0.9) | no difference shown |
| exact | 86.1% | 86.4% | +0.3 (+0.0 to +0.9) | no difference shown |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| whole | 42.0% | 0.0% | −42.0 (−56.0 to −30.0) | b lower, drops beyond its half-width |

## calibration, source generated

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 53.3% | 53.3% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierTaxId | 99.2% | 100.0% | +0.8 (+0.0 to +2.7) | no difference shown |
| fields.supplierAddress | 33.3% | 34.1% | +0.8 (+0.0 to +2.4) | no difference shown |
| fields.buyerName | 68.3% | 69.1% | +0.8 (+0.0 to +2.2) | no difference shown |
| fields.buyerTaxId | 97.5% | 97.5% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerAddress | 69.3% | 70.2% | +0.9 (+0.0 to +3.4) | no difference shown |
| fields.series | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.number | 92.0% | 94.9% | +2.9 (+0.7 to +5.9) | b higher |
| fields.issueDate | 96.9% | 98.5% | +1.5 (+0.0 to +3.9) | no difference shown |
| fields.dueDate | 94.9% | 96.2% | +1.3 (+0.0 to +4.1) | no difference shown |
| fields.poNumber | 96.7% | 96.7% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 93.3% | 99.3% | +6.0 (+2.3 to +10.1) | b higher |
| fields.subtotal | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.discount | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.taxRate | 99.1% | 100.0% | +0.9 (+0.0 to +2.8) | no difference shown |
| fields.tax | 98.6% | 98.6% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.total | 95.8% | 96.5% | +0.7 (+0.0 to +2.2) | no difference shown |
| fields.amountDue | 96.3% | 98.8% | +2.5 (+0.0 to +6.1) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 86.3% | 86.4% | +0.1 (+0.0 to +0.3) | no difference shown |
| fields.lineItems.quantity | 95.0% | 99.4% | +4.4 (+1.8 to +7.7) | b higher |
| fields.lineItems.unitPrice | 98.8% | 99.6% | +0.8 (+0.2 to +1.5) | b higher |
| fields.lineItems.taxRate | 97.9% | 100.0% | +2.1 (+0.0 to +6.5) | no difference shown |
| fields.lineItems.amount | 99.0% | 100.0% | +1.0 (+0.2 to +2.1) | b higher |
| values | 92.7% | 94.3% | +1.6 (+0.8 to +2.7) | b higher |
| exact | 92.3% | 93.7% | +1.4 (+0.7 to +2.5) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 95.1% | 96.7% | +1.6 (+0.6 to +3.0) | b higher |
| whole | 21.3% | 2.7% | −18.7 (−24.7 to −12.7) | b lower, drops beyond its half-width |
| documentSilent | | | | not compared: a gives no confidence |

10 figures are worse beyond their half-width: calibration, all, whole; calibration, language en, whole; calibration, language id, whole; calibration, level heavy, whole; calibration, level light, whole; calibration, level medium, whole; calibration, level none, whole; calibration, source cord, whole; calibration, source fatura, whole; calibration, source generated, whole.

Threshold 4 holds: none of the five figures it looks at is among them.
