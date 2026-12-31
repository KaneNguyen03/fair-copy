# A and B merged, test against extractor A, test

Threshold 0.98. For each figure both readers print, the difference b − a in points with its 95% paired interval: the same documents, or for a party field the same parties, drawn for both readers 1,000 times from the seed of evals/src/intervals.ts. "No difference shown" where the interval holds nought; a figure too small to print for either reader is not compared, nor, where a reader gives no confidence, are the coverage, the error at the threshold and the two silent errors, which stand on confidences. A figure is worse beyond its half-width when it drops, or for an error rises, by more than half its interval's width: the plan's threshold 4. It makes the command exit 1 on five figures, named before the merge was scored on test, on our own papers: all values, the total, the cells of the lines, and the coverage together with the silent error. By source and by level of damage here; every slice in the JSON written with --out.

## test, all

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 55.8% | 57.9% | +2.1 (+0.0 to +8.5) | no difference shown |
| fields.supplierTaxId | 87.8% | 89.0% | +1.2 (+0.0 to +5.1) | no difference shown |
| fields.supplierAddress | 32.1% | 35.7% | +3.6 (+0.0 to +10.1) | no difference shown |
| fields.buyerName | 72.5% | 75.8% | +3.3 (+0.0 to +6.8) | no difference shown |
| fields.buyerTaxId | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerAddress | 61.3% | 62.9% | +1.6 (+0.0 to +5.9) | no difference shown |
| fields.series | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.number | 85.9% | 85.9% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.poNumber | 97.8% | 100.0% | +2.2 (+0.0 to +7.1) | no difference shown |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 93.8% | 100.0% | +6.3 (+1.4 to +12.9) | b higher |
| fields.subtotal | 91.2% | 95.6% | +4.4 (+0.9 to +9.1) | b higher |
| fields.discount | 95.2% | 95.2% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.taxRate | 98.2% | 100.0% | +1.8 (+0.0 to +6.3) | no difference shown |
| fields.tax | 94.1% | 95.1% | +1.0 (+0.0 to +3.1) | no difference shown |
| fields.serviceCharge | | | | not compared: too small to print |
| fields.rounding | | | | not compared: too small to print |
| fields.total | 91.1% | 94.1% | +3.0 (+0.7 to +6.0) | b higher |
| fields.amountDue | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 82.8% | 83.0% | +0.1 (+0.0 to +0.5) | no difference shown |
| fields.lineItems.quantity | 91.8% | 99.4% | +7.6 (+3.9 to +11.8) | b higher |
| fields.lineItems.unitPrice | 97.3% | 99.7% | +2.4 (+1.0 to +4.2) | b higher |
| fields.lineItems.taxRate | 98.9% | 100.0% | +1.1 (+0.0 to +4.3) | no difference shown |
| fields.lineItems.amount | 95.3% | 97.4% | +2.0 (+0.5 to +3.9) | b higher |
| values | 90.2% | 92.9% | +2.8 (+1.8 to +4.2) | b higher |
| exact | 85.5% | 86.7% | +1.2 (+0.5 to +2.0) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 92.6% | 95.6% | +3.0 (+1.7 to +4.7) | b higher |
| whole | 23.3% | 7.3% | −16.0 (−22.7 to −10.0) | b lower, drops beyond its half-width |
| documentSilent | | | | not compared: a gives no confidence |

## test, level heavy

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 54.5% | 54.5% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierTaxId | | | | not compared: too small to print |
| fields.supplierAddress | 19.0% | 23.8% | +4.8 (+0.0 to +10.5) | no difference shown |
| fields.buyerName | 54.5% | 68.2% | +13.6 (+0.0 to +28.6) | no difference shown |
| fields.buyerTaxId | | | | not compared: too small to print |
| fields.buyerAddress | | | | not compared: too small to print |
| fields.series | | | | not compared: too small to print |
| fields.number | 82.6% | 82.6% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | | | | not compared: too small to print |
| fields.poNumber | | | | not compared: too small to print |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 85.7% | 100.0% | +14.3 (+0.0 to +30.0) | no difference shown |
| fields.subtotal | | | | not compared: too small to print |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | | | | not compared: too small to print |
| fields.tax | 95.0% | 100.0% | +5.0 (+0.0 to +15.8) | no difference shown |
| fields.total | 83.3% | 91.7% | +8.3 (+0.0 to +20.0) | no difference shown |
| fields.amountDue | | | | not compared: too small to print |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 73.5% | 73.5% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.lineItems.quantity | 92.3% | 100.0% | +7.7 (+0.0 to +18.0) | no difference shown |
| fields.lineItems.unitPrice | 97.8% | 99.4% | +1.7 (+0.0 to +5.8) | no difference shown |
| fields.lineItems.taxRate | | | | not compared: too small to print |
| fields.lineItems.amount | 97.9% | 97.9% | +0.0 (−3.2 to +2.9) | no difference shown |
| values | 88.4% | 91.4% | +3.0 (+1.0 to +5.7) | b higher |
| exact | 88.0% | 90.6% | +2.6 (+0.9 to +4.8) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 91.4% | 94.1% | +2.7 (+0.4 to +5.7) | b higher |
| whole | 11.1% | 3.7% | −7.4 (−22.2 to +7.4) | no difference shown |

## test, level light

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 46.2% | 46.2% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierTaxId | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierAddress | 25.0% | 25.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerName | 69.6% | 69.6% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerTaxId | | | | not compared: too small to print |
| fields.buyerAddress | 76.2% | 76.2% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.series | | | | not compared: too small to print |
| fields.number | 76.9% | 76.9% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | | | | not compared: too small to print |
| fields.poNumber | | | | not compared: too small to print |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.subtotal | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | | | | not compared: too small to print |
| fields.tax | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.total | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.amountDue | | | | not compared: too small to print |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 88.3% | 88.3% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.lineItems.quantity | 99.6% | 100.0% | +0.4 (+0.0 to +1.5) | no difference shown |
| fields.lineItems.unitPrice | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.lineItems.taxRate | | | | not compared: too small to print |
| fields.lineItems.amount | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| values | 94.8% | 94.9% | +0.1 (+0.0 to +0.2) | no difference shown |
| exact | 94.8% | 94.8% | +0.1 (+0.0 to +0.2) | no difference shown |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 97.3% | 97.3% | +0.1 (+0.0 to +0.3) | no difference shown |
| whole | 22.2% | 7.4% | −14.8 (−29.6 to −3.7) | b lower, drops beyond its half-width |
| documentSilent | | | | not compared: a gives no confidence |

## test, level medium

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 48.3% | 48.3% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierTaxId | 96.2% | 96.2% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierAddress | 20.8% | 20.8% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerName | 66.7% | 66.7% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerTaxId | | | | not compared: too small to print |
| fields.buyerAddress | 58.3% | 58.3% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.series | | | | not compared: too small to print |
| fields.number | 85.2% | 85.2% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | | | | not compared: too small to print |
| fields.poNumber | | | | not compared: too small to print |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 95.7% | 100.0% | +4.3 (+0.0 to +14.8) | no difference shown |
| fields.subtotal | 96.3% | 96.3% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | 95.7% | 100.0% | +4.3 (+0.0 to +14.3) | no difference shown |
| fields.tax | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.total | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.amountDue | | | | not compared: too small to print |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 82.6% | 83.1% | +0.4 (+0.0 to +1.5) | no difference shown |
| fields.lineItems.quantity | 96.4% | 100.0% | +3.6 (+0.0 to +8.4) | no difference shown |
| fields.lineItems.unitPrice | 97.1% | 100.0% | +2.9 (+0.0 to +6.2) | no difference shown |
| fields.lineItems.taxRate | | | | not compared: too small to print |
| fields.lineItems.amount | 98.4% | 100.0% | +1.6 (+0.0 to +3.9) | no difference shown |
| values | 91.3% | 93.1% | +1.8 (+0.2 to +3.7) | b higher |
| exact | 90.8% | 92.2% | +1.4 (+0.2 to +2.9) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 94.1% | 96.1% | +2.0 (+0.1 to +4.5) | b higher |
| whole | 6.9% | 3.4% | −3.4 (−10.3 to +0.0) | no difference shown |

## test, level none

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | | | | not compared: too small to print |
| fields.supplierTaxId | | | | not compared: too small to print |
| fields.supplierAddress | | | | not compared: too small to print |
| fields.buyerName | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.number | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | | | | not compared: too small to print |
| fields.poNumber | | | | not compared: too small to print |
| fields.subtotal | 82.2% | 93.3% | +11.1 (+2.4 to +21.4) | b higher |
| fields.discount | | | | not compared: too small to print |
| fields.tax | 81.5% | 81.5% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.serviceCharge | | | | not compared: too small to print |
| fields.rounding | | | | not compared: too small to print |
| fields.total | 85.5% | 89.1% | +3.6 (+0.0 to +8.9) | no difference shown |
| fields.amountDue | | | | not compared: too small to print |
| fields.lineItems.quantity | 51.8% | 94.0% | +42.2 (+24.6 to +57.1) | b higher |
| fields.lineItems.unitPrice | | | | not compared: too small to print |
| fields.lineItems.amount | 69.9% | 82.5% | +12.6 (+2.8 to +23.9) | b higher |
| values | 75.1% | 89.4% | +14.4 (+9.0 to +20.1) | b higher |
| exact | 31.5% | 32.6% | +1.1 (+0.0 to +2.6) | no difference shown |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 61.5% | 88.3% | +26.8 (+15.6 to +38.4) | b higher |
| whole | 35.8% | 10.4% | −25.4 (−37.3 to −13.4) | b lower, drops beyond its half-width |

## test, source cord

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.subtotal | 71.4% | 89.3% | +17.9 (+3.8 to +32.3) | b higher |
| fields.discount | | | | not compared: too small to print |
| fields.tax | | | | not compared: too small to print |
| fields.serviceCharge | | | | not compared: too small to print |
| fields.rounding | | | | not compared: too small to print |
| fields.total | 79.5% | 84.6% | +5.1 (+0.0 to +13.2) | no difference shown |
| fields.lineItems.quantity | 51.8% | 94.0% | +42.2 (+23.5 to +58.6) | b higher |
| fields.lineItems.unitPrice | | | | not compared: too small to print |
| fields.lineItems.amount | 69.9% | 82.5% | +12.6 (+3.3 to +24.0) | b higher |
| values | 65.3% | 86.3% | +21.0 (+12.5 to +28.6) | b higher |
| exact | 0.0% | 0.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 61.5% | 88.3% | +26.8 (+16.2 to +37.9) | b higher |
| whole | 33.3% | 14.3% | −19.0 (−35.7 to −4.8) | b lower, drops beyond its half-width |

## test, source fatura

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | | | | not compared: too small to print |
| fields.supplierTaxId | | | | not compared: too small to print |
| fields.supplierAddress | | | | not compared: too small to print |
| fields.buyerName | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.number | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | | | | not compared: too small to print |
| fields.poNumber | | | | not compared: too small to print |
| fields.subtotal | | | | not compared: too small to print |
| fields.discount | | | | not compared: too small to print |
| fields.tax | | | | not compared: too small to print |
| fields.total | | | | not compared: too small to print |
| fields.amountDue | | | | not compared: too small to print |
| values | 91.9% | 94.8% | +2.9 (+0.0 to +6.5) | no difference shown |
| exact | 86.1% | 89.0% | +2.9 (+0.0 to +6.3) | no difference shown |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| whole | 40.0% | 4.0% | −36.0 (−56.0 to −20.0) | b lower, drops beyond its half-width |

## test, source generated

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 49.4% | 49.4% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierTaxId | 97.2% | 97.2% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierAddress | 21.7% | 23.2% | +1.4 (+0.0 to +3.3) | no difference shown |
| fields.buyerName | 63.8% | 68.1% | +4.3 (+0.0 to +9.1) | no difference shown |
| fields.buyerTaxId | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.buyerAddress | 61.3% | 62.9% | +1.6 (+0.0 to +5.6) | no difference shown |
| fields.series | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.number | 81.6% | 81.6% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.poNumber | 97.4% | 100.0% | +2.6 (+0.0 to +8.3) | no difference shown |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 93.8% | 100.0% | +6.3 (+1.5 to +13.2) | b higher |
| fields.subtotal | 97.1% | 97.1% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | 98.2% | 100.0% | +1.8 (+0.0 to +6.1) | no difference shown |
| fields.tax | 98.7% | 100.0% | +1.3 (+0.0 to +4.2) | no difference shown |
| fields.total | 95.0% | 97.5% | +2.5 (+0.0 to +6.3) | no difference shown |
| fields.amountDue | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 82.8% | 83.0% | +0.1 (+0.0 to +0.5) | no difference shown |
| fields.lineItems.quantity | 96.4% | 100.0% | +3.6 (+0.8 to +7.1) | b higher |
| fields.lineItems.unitPrice | 98.4% | 99.9% | +1.5 (+0.3 to +3.1) | b higher |
| fields.lineItems.taxRate | 98.9% | 100.0% | +1.1 (+0.0 to +4.3) | no difference shown |
| fields.lineItems.amount | 98.9% | 99.5% | +0.5 (−0.5 to +1.8) | no difference shown |
| values | 91.9% | 93.3% | +1.5 (+0.6 to +2.5) | b higher |
| exact | 91.6% | 92.8% | +1.2 (+0.5 to +2.0) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 94.6% | 96.1% | +1.4 (+0.5 to +2.6) | b higher |
| whole | 13.3% | 4.8% | −8.4 (−15.7 to −2.4) | b lower, drops beyond its half-width |
| documentSilent | | | | not compared: a gives no confidence |

8 figures are worse beyond their half-width: test, all, whole; test, language en, whole; test, language id, whole; test, level light, whole; test, level none, whole; test, source cord, whole; test, source fatura, whole; test, source generated, whole.

Threshold 4 holds: none of the five figures it looks at is among them.
