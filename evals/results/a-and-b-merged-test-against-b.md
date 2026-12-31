# A and B merged, test against extractor B, test

Threshold 0.98. For each figure both readers print, the difference b − a in points with its 95% paired interval: the same documents, or for a party field the same parties, drawn for both readers 1,000 times from the seed of evals/src/intervals.ts. "No difference shown" where the interval holds nought; a figure too small to print for either reader is not compared, nor, where a reader gives no confidence, are the coverage, the error at the threshold and the two silent errors, which stand on confidences. A figure is worse beyond its half-width when it drops, or for an error rises, by more than half its interval's width: the plan's threshold 4. It makes the command exit 1 on five figures, named before the merge was scored on test, on our own papers: all values, the total, the cells of the lines, and the coverage together with the silent error. By source and by level of damage here; every slice in the JSON written with --out.

## test, all

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 90.5% | 57.9% | −32.6 (−58.9 to −7.5) | b lower, drops beyond its half-width |
| fields.supplierTaxId | 91.5% | 89.0% | −2.4 (−9.1 to +0.0) | no difference shown |
| fields.supplierAddress | 65.5% | 35.7% | −29.8 (−57.0 to +10.0) | no difference shown |
| fields.buyerName | 75.8% | 75.8% | +0.0 (−13.6 to +11.1) | no difference shown |
| fields.buyerTaxId | 92.9% | 100.0% | +7.1 (+0.0 to +13.0) | no difference shown |
| fields.buyerAddress | 62.9% | 62.9% | +0.0 (−15.8 to +9.8) | no difference shown |
| fields.series | 66.7% | 100.0% | +33.3 (+15.0 to +52.2) | b higher |
| fields.number | 93.9% | 85.9% | −8.1 (−16.5 to −0.9) | b lower, drops beyond its half-width |
| fields.issueDate | 99.0% | 100.0% | +1.0 (+0.0 to +3.3) | no difference shown |
| fields.dueDate | 95.7% | 100.0% | +4.3 (+0.0 to +10.9) | no difference shown |
| fields.poNumber | 88.9% | 100.0% | +11.1 (+2.3 to +21.3) | b higher |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 98.4% | 100.0% | +1.6 (+0.0 to +4.8) | no difference shown |
| fields.subtotal | 91.2% | 95.6% | +4.4 (+0.0 to +9.3) | no difference shown |
| fields.discount | 90.5% | 95.2% | +4.8 (+0.0 to +17.4) | no difference shown |
| fields.taxRate | 98.2% | 100.0% | +1.8 (+0.0 to +5.7) | no difference shown |
| fields.tax | 89.2% | 95.1% | +5.9 (+0.9 to +11.3) | b higher |
| fields.serviceCharge | | | | not compared: too small to print |
| fields.rounding | | | | not compared: too small to print |
| fields.total | 88.9% | 94.1% | +5.2 (+0.7 to +10.0) | b higher |
| fields.amountDue | 97.8% | 100.0% | +2.2 (+0.0 to +7.4) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 89.7% | 83.0% | −6.8 (−15.2 to +2.2) | no difference shown |
| fields.lineItems.quantity | 94.4% | 99.4% | +5.0 (+0.5 to +12.8) | b higher |
| fields.lineItems.unitPrice | 97.7% | 99.7% | +2.0 (+0.6 to +3.9) | b higher |
| fields.lineItems.taxRate | 99.6% | 100.0% | +0.4 (+0.0 to +1.1) | no difference shown |
| fields.lineItems.amount | 94.7% | 97.4% | +2.6 (+0.9 to +5.1) | b higher |
| values | 92.6% | 92.9% | +0.3 (−1.9 to +2.5) | no difference shown |
| exact | 65.7% | 86.7% | +21.0 (+16.3 to +25.1) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 94.6% | 95.6% | +0.9 (−1.6 to +3.8) | no difference shown |
| whole | 10.0% | 7.3% | −2.7 (−7.3 to +1.3) | no difference shown |
| documentSilent | | | | not compared: a gives no confidence |

## test, level heavy

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 86.4% | 54.5% | −31.8 (−66.7 to −8.7) | b lower, drops beyond its half-width |
| fields.supplierTaxId | | | | not compared: too small to print |
| fields.supplierAddress | 57.1% | 23.8% | −33.3 (−60.7 to −4.8) | b lower, drops beyond its half-width |
| fields.buyerName | 68.2% | 68.2% | +0.0 (−15.4 to +12.0) | no difference shown |
| fields.buyerTaxId | | | | not compared: too small to print |
| fields.buyerAddress | | | | not compared: too small to print |
| fields.series | | | | not compared: too small to print |
| fields.number | 91.3% | 82.6% | −8.7 (−26.1 to +5.6) | no difference shown |
| fields.issueDate | 95.5% | 100.0% | +4.5 (+0.0 to +14.3) | no difference shown |
| fields.dueDate | | | | not compared: too small to print |
| fields.poNumber | | | | not compared: too small to print |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 95.2% | 100.0% | +4.8 (+0.0 to +15.8) | no difference shown |
| fields.subtotal | | | | not compared: too small to print |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | | | | not compared: too small to print |
| fields.tax | 90.0% | 100.0% | +10.0 (+0.0 to +26.3) | no difference shown |
| fields.total | 87.5% | 91.7% | +4.2 (+0.0 to +13.0) | no difference shown |
| fields.amountDue | | | | not compared: too small to print |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 85.8% | 73.5% | −12.3 (−29.1 to −1.1) | b lower |
| fields.lineItems.quantity | 83.3% | 100.0% | +16.7 (+0.6 to +35.4) | b higher |
| fields.lineItems.unitPrice | 95.5% | 99.4% | +3.9 (+0.0 to +12.3) | no difference shown |
| fields.lineItems.taxRate | | | | not compared: too small to print |
| fields.lineItems.amount | 91.5% | 97.9% | +6.4 (+0.0 to +18.1) | no difference shown |
| values | 88.3% | 91.4% | +3.1 (−3.7 to +9.8) | no difference shown |
| exact | 68.4% | 90.6% | +22.3 (+12.5 to +31.6) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 89.8% | 94.1% | +4.3 (−3.1 to +12.1) | no difference shown |
| whole | 11.1% | 3.7% | −7.4 (−18.5 to +0.0) | no difference shown |

## test, level light

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 92.3% | 46.2% | −46.2 (−81.5 to −13.0) | b lower, drops beyond its half-width |
| fields.supplierTaxId | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierAddress | 75.0% | 25.0% | −50.0 (−81.3 to +0.0) | no difference shown, drops beyond its half-width |
| fields.buyerName | 78.3% | 69.6% | −8.7 (−33.3 to +10.7) | no difference shown |
| fields.buyerTaxId | | | | not compared: too small to print |
| fields.buyerAddress | 76.2% | 76.2% | +0.0 (−26.3 to +20.0) | no difference shown |
| fields.series | | | | not compared: too small to print |
| fields.number | 88.5% | 76.9% | −11.5 (−30.8 to +8.0) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | | | | not compared: too small to print |
| fields.poNumber | | | | not compared: too small to print |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.subtotal | 91.7% | 100.0% | +8.3 (+0.0 to +20.8) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | | | | not compared: too small to print |
| fields.tax | 96.3% | 100.0% | +3.7 (+0.0 to +11.1) | no difference shown |
| fields.total | 88.9% | 100.0% | +11.1 (+0.0 to +25.9) | no difference shown |
| fields.amountDue | | | | not compared: too small to print |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 97.2% | 88.3% | −8.8 (−22.3 to −2.1) | b lower |
| fields.lineItems.quantity | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.lineItems.unitPrice | 99.2% | 100.0% | +0.8 (+0.0 to +2.8) | no difference shown |
| fields.lineItems.taxRate | | | | not compared: too small to print |
| fields.lineItems.amount | 98.3% | 100.0% | +1.7 (+0.3 to +4.1) | b higher |
| values | 97.1% | 94.9% | −2.2 (−4.9 to −0.4) | b lower |
| exact | 74.0% | 94.8% | +20.8 (+12.5 to +28.5) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 98.8% | 97.3% | −1.5 (−4.2 to +0.4) | no difference shown |
| whole | 14.8% | 7.4% | −7.4 (−18.5 to +0.0) | no difference shown |
| documentSilent | | | | not compared: a gives no confidence |

## test, level medium

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 89.7% | 48.3% | −41.4 (−72.7 to +0.0) | no difference shown, drops beyond its half-width |
| fields.supplierTaxId | 96.2% | 96.2% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierAddress | 66.7% | 20.8% | −45.8 (−74.4 to −5.3) | b lower, drops beyond its half-width |
| fields.buyerName | 75.0% | 66.7% | −8.3 (−35.0 to +7.7) | no difference shown |
| fields.buyerTaxId | | | | not compared: too small to print |
| fields.buyerAddress | 58.3% | 58.3% | +0.0 (−22.2 to +14.3) | no difference shown |
| fields.series | | | | not compared: too small to print |
| fields.number | 100.0% | 85.2% | −14.8 (−29.6 to −3.7) | b lower, drops beyond its half-width |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | | | | not compared: too small to print |
| fields.poNumber | | | | not compared: too small to print |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.subtotal | 100.0% | 96.3% | −3.7 (−11.5 to +0.0) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.tax | 96.4% | 100.0% | +3.6 (+0.0 to +10.7) | no difference shown |
| fields.total | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.amountDue | | | | not compared: too small to print |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 83.5% | 83.1% | −0.4 (−18.4 to +18.8) | no difference shown |
| fields.lineItems.quantity | 99.2% | 100.0% | +0.8 (+0.0 to +2.0) | no difference shown |
| fields.lineItems.unitPrice | 99.2% | 100.0% | +0.8 (+0.0 to +1.8) | no difference shown |
| fields.lineItems.taxRate | | | | not compared: too small to print |
| fields.lineItems.amount | 98.8% | 100.0% | +1.2 (+0.0 to +2.5) | no difference shown |
| values | 93.9% | 93.1% | −0.8 (−4.5 to +3.3) | no difference shown |
| exact | 68.7% | 92.2% | +23.5 (+14.6 to +31.3) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 95.6% | 96.1% | +0.6 (−3.9 to +6.1) | no difference shown |
| whole | 6.9% | 3.4% | −3.4 (−13.8 to +6.9) | no difference shown |

## test, level none

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | | | | not compared: too small to print |
| fields.supplierTaxId | | | | not compared: too small to print |
| fields.supplierAddress | | | | not compared: too small to print |
| fields.buyerName | 81.8% | 100.0% | +18.2 (+3.8 to +35.3) | b higher |
| fields.number | 95.7% | 100.0% | +4.3 (+0.0 to +14.3) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | | | | not compared: too small to print |
| fields.poNumber | | | | not compared: too small to print |
| fields.subtotal | 91.1% | 93.3% | +2.2 (+0.0 to +7.7) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.tax | 74.1% | 81.5% | +7.4 (−7.1 to +23.3) | no difference shown |
| fields.serviceCharge | | | | not compared: too small to print |
| fields.rounding | | | | not compared: too small to print |
| fields.total | 83.6% | 89.1% | +5.5 (−3.7 to +14.8) | no difference shown |
| fields.amountDue | | | | not compared: too small to print |
| fields.lineItems.quantity | 90.4% | 94.0% | +3.6 (−1.6 to +11.4) | no difference shown |
| fields.lineItems.unitPrice | | | | not compared: too small to print |
| fields.lineItems.amount | 80.6% | 82.5% | +1.9 (−3.1 to +8.0) | no difference shown |
| values | 83.5% | 89.4% | +5.9 (+3.0 to +9.1) | b higher |
| exact | 21.6% | 32.6% | +11.0 (+6.4 to +16.3) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 84.4% | 88.3% | +3.9 (−0.5 to +9.5) | no difference shown |
| whole | 9.0% | 10.4% | +1.5 (−3.0 to +6.0) | no difference shown |

## test, source cord

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.subtotal | 89.3% | 89.3% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.tax | | | | not compared: too small to print |
| fields.serviceCharge | | | | not compared: too small to print |
| fields.rounding | | | | not compared: too small to print |
| fields.total | 76.9% | 84.6% | +7.7 (−5.0 to +20.5) | no difference shown |
| fields.lineItems.quantity | 90.4% | 94.0% | +3.6 (−1.9 to +10.8) | no difference shown |
| fields.lineItems.unitPrice | | | | not compared: too small to print |
| fields.lineItems.amount | 80.6% | 82.5% | +1.9 (−2.9 to +7.5) | no difference shown |
| values | 81.3% | 86.3% | +5.0 (+1.0 to +9.4) | b higher |
| exact | 0.0% | 0.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 84.4% | 88.3% | +3.9 (−0.5 to +9.3) | no difference shown |
| whole | 9.5% | 14.3% | +4.8 (+0.0 to +11.9) | no difference shown |

## test, source fatura

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | | | | not compared: too small to print |
| fields.supplierTaxId | | | | not compared: too small to print |
| fields.supplierAddress | | | | not compared: too small to print |
| fields.buyerName | 81.8% | 100.0% | +18.2 (+4.3 to +34.8) | b higher |
| fields.number | 95.7% | 100.0% | +4.3 (+0.0 to +13.6) | no difference shown |
| fields.issueDate | 100.0% | 100.0% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.dueDate | | | | not compared: too small to print |
| fields.poNumber | | | | not compared: too small to print |
| fields.subtotal | | | | not compared: too small to print |
| fields.discount | | | | not compared: too small to print |
| fields.tax | | | | not compared: too small to print |
| fields.total | | | | not compared: too small to print |
| fields.amountDue | | | | not compared: too small to print |
| values | 87.3% | 94.8% | +7.5 (+3.6 to +11.6) | b higher |
| exact | 59.0% | 89.0% | +30.1 (+21.6 to +37.9) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| whole | 8.0% | 4.0% | −4.0 (−12.0 to +0.0) | no difference shown |

## test, source generated

| Figure | a | b | b − a (95% paired interval) | Verdict |
| --- | --- | --- | --- | --- |
| fields.supplierName | 89.6% | 49.4% | −40.3 (−70.9 to −11.7) | b lower, drops beyond its half-width |
| fields.supplierTaxId | 97.2% | 97.2% | +0.0 (+0.0 to +0.0) | no difference shown |
| fields.supplierAddress | 66.7% | 23.2% | −43.5 (−68.5 to −3.8) | b lower, drops beyond its half-width |
| fields.buyerName | 73.9% | 68.1% | −5.8 (−25.0 to +6.2) | no difference shown |
| fields.buyerTaxId | 92.9% | 100.0% | +7.1 (+0.0 to +13.3) | no difference shown |
| fields.buyerAddress | 62.9% | 62.9% | +0.0 (−16.3 to +9.7) | no difference shown |
| fields.series | 66.7% | 100.0% | +33.3 (+13.6 to +52.0) | b higher |
| fields.number | 93.4% | 81.6% | −11.8 (−22.2 to −2.7) | b lower, drops beyond its half-width |
| fields.issueDate | 98.6% | 100.0% | +1.4 (+0.0 to +4.2) | no difference shown |
| fields.dueDate | 95.3% | 100.0% | +4.7 (+0.0 to +12.2) | no difference shown |
| fields.poNumber | 97.4% | 100.0% | +2.6 (+0.0 to +8.3) | no difference shown |
| fields.periodStart | | | | not compared: too small to print |
| fields.periodEnd | | | | not compared: too small to print |
| fields.currency | 98.4% | 100.0% | +1.6 (+0.0 to +5.0) | no difference shown |
| fields.subtotal | 91.3% | 97.1% | +5.8 (−1.3 to +13.2) | no difference shown |
| fields.discount | | | | not compared: too small to print |
| fields.taxRate | 98.2% | 100.0% | +1.8 (+0.0 to +5.5) | no difference shown |
| fields.tax | 94.7% | 100.0% | +5.3 (+1.3 to +11.0) | b higher |
| fields.total | 92.5% | 97.5% | +5.0 (+1.2 to +10.4) | b higher |
| fields.amountDue | 97.7% | 100.0% | +2.3 (+0.0 to +8.3) | no difference shown |
| fields.bankAccount | | | | not compared: too small to print |
| fields.lineItems.description | 89.7% | 83.0% | −6.8 (−15.2 to +2.2) | no difference shown |
| fields.lineItems.quantity | 94.9% | 100.0% | +5.1 (+0.3 to +13.1) | b higher |
| fields.lineItems.unitPrice | 98.2% | 99.9% | +1.6 (+0.4 to +3.7) | b higher |
| fields.lineItems.taxRate | 99.6% | 100.0% | +0.4 (+0.0 to +1.1) | no difference shown |
| fields.lineItems.amount | 96.7% | 99.5% | +2.7 (+0.9 to +5.5) | b higher |
| values | 93.6% | 93.3% | −0.3 (−2.7 to +2.2) | no difference shown |
| exact | 70.6% | 92.8% | +22.1 (+16.9 to +27.0) | b higher |
| coverage | | | | not compared: a gives no confidence |
| errorAtThreshold | | | | not compared: a gives no confidence |
| fieldSilent | | | | not compared: a gives no confidence |
| faultAmongAccepted | | | | not compared: a gives no confidence |
| silentWithMadeUp | | | | not compared: a gives no confidence |
| cells | 95.3% | 96.1% | +0.7 (−2.0 to +3.5) | no difference shown |
| whole | 10.8% | 4.8% | −6.0 (−12.0 to +0.0) | no difference shown |
| documentSilent | | | | not compared: a gives no confidence |

19 figures are worse beyond their half-width: test, all, fields.supplierName; test, all, fields.number; test, kind noise, values; test, language en, whole; test, language vi, fields.number; test, language vi, fields.lineItems.description; test, language vi, values; test, language vi, exact; test, language vi, cells; test, level heavy, fields.supplierName; test, level heavy, fields.supplierAddress; test, level light, fields.supplierName; test, level light, fields.supplierAddress; test, level medium, fields.supplierName; test, level medium, fields.supplierAddress; test, level medium, fields.number; test, source generated, fields.supplierName; test, source generated, fields.supplierAddress; test, source generated, fields.number.

Threshold 4 holds: none of the five figures it looks at is among them.
