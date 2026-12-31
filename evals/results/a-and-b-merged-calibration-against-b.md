# A and B merged, calibration against extractor B, calibration

Threshold 0.98. For each figure both readers print, the difference b − a in points with its 95% paired interval: the same documents, or for a party field the same parties, drawn for both readers 1,000 times from the seed of evals/src/intervals.ts. "No difference shown" where the interval holds nought; a figure too small to print for either reader is not compared, nor, where a reader gives no confidence, are the coverage, the error at the threshold and the two silent errors, which stand on confidences. A figure is worse beyond its half-width when it drops, or for an error rises, by more than half its interval's width: the plan's threshold 4. It makes the command exit 1 on five figures, named before the merge was scored on test, on our own papers: all values, the total, the cells of the lines, and the coverage together with the silent error. By source and by level of damage here; every slice in the JSON written with --out.

## calibration, all

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 83.2% | 60.0% | −23.2 (−51.8 to +3.4) | no difference shown |
| fields.supplierTaxId | 93.9% | 100.0% | +6.1 (+2.3 to +10.7) | b higher |
| fields.supplierAddress | 63.9% | 43.4% | −20.5 (−53.8 to +20.7) | no difference shown |
| fields.buyerName | 82.0% | 76.4% | −5.6 (−15.2 to +1.9) | no difference shown |
| fields.buyerTaxId | 88.6% | 97.5% | +8.9 (+3.1 to +15.4) | b higher |
| fields.buyerAddress | 70.2% | 70.2% | +0.0 (−3.9 to +5.7) | no difference shown |
| fields.series | 92.5% | 100.0% | +7.5 (+0.0 to +16.1) | no difference shown |
| fields.number | 87.9% | 96.2% | +8.2 (+3.3 to +13.5) | b higher |
| fields.issueDate | 99.4% | 98.9% | −0.6 (−1.8 to +0.0) | no difference shown |
| fields.dueDate | 95.1% | 97.6% | +2.4 (+0.0 to +5.4) | no difference shown |
| fields.poNumber | 85.1% | 97.0% | +11.9 (+2.4 to +22.2) | b higher |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 99.3% | 99.3% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.subtotal | 94.4% | 97.7% | +3.3 (−0.5 to +6.7) | no difference shown |
| fields.discount | 90.0% | 100.0% | +10.0 (+2.4 to +20.0) | b higher |
| fields.taxRate | 99.1% | 100.0% | +0.9 (+0.0 to +2.8) | no difference shown |
| fields.tax | 90.4% | 96.5% | +6.1 (+1.0 to +10.7) | b higher |
| fields.serviceCharge | | | | not compared: too small to print |
| fields.total | 93.9% | 95.7% | +1.8 (−1.8 to +5.3) | no difference shown |
| fields.amountDue | 98.8% | 98.8% | +0.0 (−3.6 to +3.7) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 93.3% | 86.4% | −6.9 (−10.7 to −3.5) | b lower, drops beyond its half-width |
| fields.lineItems.quantity | 93.1% | 99.2% | +6.0 (+2.0 to +11.2) | b higher |
| fields.lineItems.unitPrice | 97.6% | 99.5% | +1.9 (+0.2 to +4.6) | b higher |
| fields.lineItems.discount | | | | not compared: too small to print |
| fields.lineItems.taxRate | 99.7% | 100.0% | +0.3 (+0.0 to +1.0) | no difference shown |
| fields.lineItems.amount | 96.5% | 99.6% | +3.0 (+1.2 to +5.4) | b higher |
| values | 93.3% | 94.3% | +1.0 (−0.5 to +2.9) | no difference shown |
| exact | 66.3% | 85.4% | +19.1 (+15.1 to +23.5) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 95.4% | 96.7% | +1.4 (−0.5 to +3.8) | no difference shown |
| whole | 5.0% | 4.7% | −0.3 (−2.7 to +1.7) | no difference shown |
| documentSilent | | | | not compared: a gives no confidence |

## calibration, level heavy

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 81.0% | 57.1% | −23.8 (−55.0 to +4.5) | no difference shown |
| fields.supplierTaxId | 90.6% | 100.0% | +9.4 (+0.0 to +16.1) | no difference shown |
| fields.supplierAddress | 67.6% | 38.2% | −29.4 (−66.7 to +14.3) | no difference shown |
| fields.buyerName | 77.8% | 72.2% | −5.6 (−18.2 to +0.0) | no difference shown |
| fields.buyerTaxId | 76.2% | 90.5% | +14.3 (+0.0 to +20.0) | no difference shown |
| fields.buyerAddress | 68.8% | 71.9% | +3.1 (−8.3 to +17.4) | no difference shown |
| fields.series | | | | not compared: too small to print |
| fields.number | 86.0% | 90.7% | +4.7 (−4.5 to +13.6) | no difference shown |
| fields.issueDate | 97.4% | 97.4% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | 79.2% | 87.5% | +8.3 (+0.0 to +20.8) | no difference shown |
| fields.poNumber | | | | not compared: too small to print |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 97.7% | 97.7% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.subtotal | 91.9% | 100.0% | +8.1 (+0.0 to +18.2) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | 97.2% | 100.0% | +2.8 (+0.0 to +8.8) | no difference shown |
| fields.tax | 90.2% | 95.1% | +4.9 (−3.0 to +15.4) | no difference shown |
| fields.total | 95.3% | 88.4% | −7.0 (−17.1 to +2.3) | no difference shown |
| fields.amountDue | 96.0% | 96.0% | +0.0 (−12.0 to +11.1) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 90.0% | 85.3% | −4.7 (−15.5 to +3.7) | no difference shown |
| fields.lineItems.quantity | 92.2% | 98.5% | +6.3 (+0.3 to +14.0) | b higher |
| fields.lineItems.unitPrice | 94.6% | 98.9% | +4.2 (−0.4 to +12.2) | no difference shown |
| fields.lineItems.taxRate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.lineItems.amount | 93.9% | 100.0% | +6.1 (+0.9 to +14.2) | b higher |
| values | 91.4% | 93.7% | +2.3 (−2.2 to +8.7) | no difference shown |
| exact | 68.6% | 93.0% | +24.4 (+15.4 to +31.9) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 93.2% | 96.3% | +3.1 (−2.0 to +10.1) | no difference shown |
| whole | 8.0% | 4.0% | −4.0 (−10.0 to +0.0) | no difference shown |
| documentSilent | | | | not compared: a gives no confidence |

## calibration, level light

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 78.7% | 61.7% | −17.0 (−45.2 to +9.5) | no difference shown |
| fields.supplierTaxId | 97.9% | 100.0% | +2.1 (+0.0 to +6.9) | no difference shown |
| fields.supplierAddress | 64.6% | 41.7% | −22.9 (−62.5 to +15.7) | no difference shown |
| fields.buyerName | 70.5% | 65.9% | −4.5 (−14.0 to +0.0) | no difference shown |
| fields.buyerTaxId | 89.3% | 100.0% | +10.7 (+0.0 to +29.4) | no difference shown |
| fields.buyerAddress | 69.8% | 67.4% | −2.3 (−7.8 to +0.0) | no difference shown |
| fields.series | | | | not compared: too small to print |
| fields.number | 78.7% | 97.9% | +19.1 (+8.0 to +32.0) | b higher |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.poNumber | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.subtotal | 93.3% | 100.0% | +6.7 (+0.0 to +15.0) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.tax | 92.0% | 100.0% | +8.0 (+2.0 to +16.0) | b higher |
| fields.total | 96.0% | 100.0% | +4.0 (+0.0 to +10.0) | no difference shown |
| fields.amountDue | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 94.0% | 84.2% | −9.8 (−16.7 to −4.8) | b lower, drops beyond its half-width |
| fields.lineItems.quantity | 99.3% | 100.0% | +0.7 (+0.0 to +1.7) | no difference shown |
| fields.lineItems.unitPrice | 99.8% | 100.0% | +0.2 (+0.0 to +0.8) | no difference shown |
| fields.lineItems.taxRate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.lineItems.amount | 99.8% | 100.0% | +0.2 (+0.0 to +0.7) | no difference shown |
| values | 95.5% | 94.3% | −1.2 (−2.1 to −0.2) | b lower, drops beyond its half-width |
| exact | 78.6% | 94.0% | +15.4 (+10.7 to +20.6) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 98.3% | 96.3% | −2.0 (−3.6 to −0.8) | b lower, drops beyond its half-width |
| whole | 4.0% | 4.0% | +0.0 (−8.0 to +8.0) | no difference shown |

## calibration, level medium

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 71.7% | 41.3% | −30.4 (−73.7 to +21.4) | no difference shown |
| fields.supplierTaxId | 95.7% | 100.0% | +4.3 (+0.0 to +10.0) | no difference shown |
| fields.supplierAddress | 65.9% | 22.0% | −43.9 (−75.4 to +16.7) | no difference shown |
| fields.buyerName | 83.7% | 69.8% | −14.0 (−30.5 to +0.0) | no difference shown |
| fields.buyerTaxId | 96.7% | 100.0% | +3.3 (+0.0 to +8.0) | no difference shown |
| fields.buyerAddress | 71.8% | 71.8% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.series | | | | not compared: too small to print |
| fields.number | 87.5% | 95.8% | +8.3 (−2.2 to +18.8) | no difference shown |
| fields.issueDate | 100.0% | 97.7% | −2.3 (−7.3 to +0.0) | no difference shown |
| fields.dueDate | 96.4% | 100.0% | +3.6 (+0.0 to +12.5) | no difference shown |
| fields.poNumber | 95.5% | 95.5% | +0.0 (−13.6 to +13.3) | no difference shown |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.subtotal | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.tax | 95.7% | 100.0% | +4.3 (+0.0 to +10.9) | no difference shown |
| fields.total | 98.0% | 100.0% | +2.0 (+0.0 to +6.0) | no difference shown |
| fields.amountDue | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 95.2% | 89.6% | −5.6 (−10.8 to −1.6) | b lower, drops beyond its half-width |
| fields.lineItems.quantity | 87.6% | 99.8% | +12.2 (+0.4 to +26.6) | b higher |
| fields.lineItems.unitPrice | 97.9% | 99.8% | +1.9 (−0.2 to +4.6) | no difference shown |
| fields.lineItems.taxRate | | | | not compared: too small to print |
| fields.lineItems.amount | 97.5% | 100.0% | +2.5 (+0.2 to +5.1) | b higher |
| values | 93.6% | 94.8% | +1.1 (−1.8 to +3.9) | no difference shown |
| exact | 69.5% | 94.0% | +24.6 (+15.3 to +33.5) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 94.8% | 97.5% | +2.7 (−1.0 to +6.6) | no difference shown |
| whole | 6.0% | 0.0% | −6.0 (−14.0 to +0.0) | no difference shown |

## calibration, level none

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 100.0% | 78.0% | −22.0 (−52.7 to +0.0) | no difference shown |
| fields.supplierTaxId | | | | not compared: too small to print |
| fields.supplierAddress | 58.1% | 69.8% | +11.6 (−44.7 to +66.7) | no difference shown |
| fields.buyerName | 97.4% | 100.0% | +2.6 (+0.0 to +8.9) | no difference shown |
| fields.number | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.poNumber | | | | not compared: too small to print |
| fields.subtotal | 93.1% | 94.3% | +1.1 (−5.8 to +8.4) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.tax | 85.0% | 91.7% | +6.7 (−4.1 to +18.3) | no difference shown |
| fields.serviceCharge | | | | not compared: too small to print |
| fields.total | 91.2% | 94.9% | +3.7 (−1.5 to +9.5) | no difference shown |
| fields.lineItems.quantity | 94.3% | 97.6% | +3.3 (+0.4 to +6.6) | b higher |
| fields.lineItems.unitPrice | 98.0% | 98.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.lineItems.discount | | | | not compared: too small to print |
| fields.lineItems.amount | 92.7% | 97.3% | +4.5 (+0.4 to +10.8) | b higher |
| values | 91.1% | 94.5% | +3.4 (+1.0 to +5.8) | b higher |
| exact | 24.7% | 28.9% | +4.2 (+2.7 to +5.9) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 93.4% | 96.9% | +3.5 (+1.2 to +6.2) | b higher |
| whole | 4.0% | 6.7% | +2.7 (+0.7 to +5.3) | b higher |

## calibration, source cord

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.subtotal | 91.0% | 92.5% | +1.5 (−7.5 to +10.4) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.tax | 80.9% | 89.4% | +8.5 (−5.9 to +22.9) | no difference shown |
| fields.serviceCharge | | | | not compared: too small to print |
| fields.total | 90.8% | 92.9% | +2.0 (−6.1 to +10.1) | no difference shown |
| fields.lineItems.quantity | 94.3% | 97.6% | +3.3 (+0.5 to +6.7) | b higher |
| fields.lineItems.unitPrice | 98.0% | 98.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.lineItems.discount | | | | not compared: too small to print |
| fields.lineItems.amount | 92.7% | 97.3% | +4.5 (+0.0 to +10.6) | no difference shown |
| values | 91.0% | 95.1% | +4.1 (+0.7 to +7.8) | b higher |
| exact | 0.0% | 0.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 93.4% | 96.9% | +3.5 (+1.2 to +6.5) | b higher |
| whole | 6.0% | 10.0% | +4.0 (+1.0 to +8.0) | b higher |

## calibration, source fatura

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 100.0% | 78.0% | −22.0 (−47.9 to +0.0) | no difference shown |
| fields.supplierTaxId | | | | not compared: too small to print |
| fields.supplierAddress | 58.1% | 69.8% | +11.6 (−44.4 to +60.4) | no difference shown |
| fields.buyerName | 97.4% | 100.0% | +2.6 (+0.0 to +9.3) | no difference shown |
| fields.number | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.poNumber | | | | not compared: too small to print |
| fields.subtotal | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.tax | | | | not compared: too small to print |
| fields.total | 92.1% | 100.0% | +7.9 (+0.0 to +16.7) | no difference shown |
| values | 91.4% | 93.3% | +1.9 (−1.1 to +5.4) | no difference shown |
| exact | 73.8% | 86.4% | +12.5 (+8.3 to +16.5) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| whole | 0.0% | 0.0% | +0.0 (+0.0 to +0.0) | no difference shown |

## calibration, source generated

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 77.0% | 53.3% | −23.7 (−57.8 to +11.3) | no difference shown |
| fields.supplierTaxId | 95.2% | 100.0% | +4.8 (+1.6 to +7.1) | b higher |
| fields.supplierAddress | 65.9% | 34.1% | −31.7 (−68.3 to +14.8) | no difference shown |
| fields.buyerName | 77.2% | 69.1% | −8.1 (−22.2 to +0.0) | no difference shown |
| fields.buyerTaxId | 88.6% | 97.5% | +8.9 (+3.7 to +15.0) | b higher |
| fields.buyerAddress | 70.2% | 70.2% | +0.0 (−3.5 to +5.3) | no difference shown |
| fields.series | 92.5% | 100.0% | +7.5 (+0.0 to +16.7) | no difference shown |
| fields.number | 84.1% | 94.9% | +10.9 (+4.3 to +17.7) | b higher |
| fields.issueDate | 99.2% | 98.5% | −0.8 (−2.3 to +0.0) | no difference shown |
| fields.dueDate | 92.4% | 96.2% | +3.8 (+0.0 to +8.8) | no difference shown |
| fields.poNumber | 93.4% | 96.7% | +3.3 (−3.7 to +11.3) | no difference shown |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 99.3% | 99.3% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.subtotal | 95.2% | 100.0% | +4.8 (+1.6 to +8.9) | b higher |
| fields.discount | 93.1% | 100.0% | +6.9 (+0.0 to +17.6) | no difference shown |
| fields.taxRate | 99.1% | 100.0% | +0.9 (+0.0 to +2.8) | no difference shown |
| fields.tax | 92.8% | 98.6% | +5.8 (+1.5 to +10.3) | b higher |
| fields.total | 96.5% | 96.5% | +0.0 (−3.6 to +4.2) | no difference shown |
| fields.amountDue | 98.8% | 98.8% | +0.0 (−3.8 to +3.6) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 93.3% | 86.4% | −6.9 (−11.0 to −3.6) | b lower, drops beyond its half-width |
| fields.lineItems.quantity | 92.9% | 99.4% | +6.5 (+1.6 to +13.1) | b higher |
| fields.lineItems.unitPrice | 97.6% | 99.6% | +2.0 (+0.3 to +4.5) | b higher |
| fields.lineItems.taxRate | 99.7% | 100.0% | +0.3 (+0.0 to +0.9) | no difference shown |
| fields.lineItems.amount | 97.2% | 100.0% | +2.8 (+0.8 to +5.2) | b higher |
| values | 93.6% | 94.3% | +0.7 (−1.2 to +2.7) | no difference shown |
| exact | 72.5% | 93.7% | +21.3 (+17.0 to +25.8) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 95.6% | 96.7% | +1.2 (−1.1 to +3.6) | no difference shown |
| whole | 6.0% | 2.7% | −3.3 (−8.0 to +0.0) | no difference shown |
| documentSilent | | | | not compared: a gives no confidence |

15 figures are worse beyond their half-width: calibration, all, fields.lineItems.description; calibration, kind fade, values; calibration, kind noise, cells; calibration, kind shadow, values; calibration, kind stain, values; calibration, language en, fields.number; calibration, language vi, fields.lineItems.description; calibration, language vi, values; calibration, language vi, exact; calibration, language vi, cells; calibration, level light, fields.lineItems.description; calibration, level light, values; calibration, level light, cells; calibration, level medium, fields.lineItems.description; calibration, source generated, fields.lineItems.description.

Threshold 4 holds: none of the five figures it looks at is among them.
