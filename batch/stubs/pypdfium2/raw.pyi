from ctypes import Structure, c_double, c_int

from pypdfium2 import PdfDocument, PdfPage, PdfTextPage

FPDF_ERR_PASSWORD: int
FPDF_TEXTRENDERMODE_INVISIBLE: int

class FS_MATRIX(Structure):
    a: float
    b: float
    c: float
    d: float
    e: float
    f: float

class FPDF_PAGEOBJECT: ...

def FPDF_GetSecurityHandlerRevision(document: PdfDocument) -> int: ...
def FPDF_PageToDevice(
    page: PdfPage,
    start_x: int,
    start_y: int,
    size_x: int,
    size_y: int,
    rotate: int,
    page_x: c_double,
    page_y: c_double,
    device_x: c_int,
    device_y: c_int,
) -> int: ...
def FPDFText_GetCharBox(
    text: PdfTextPage,
    index: int,
    left: c_double,
    right: c_double,
    bottom: c_double,
    top: c_double,
) -> int: ...
def FPDFText_GetFontSize(text: PdfTextPage, index: int) -> float: ...
def FPDFText_GetMatrix(text: PdfTextPage, index: int, matrix: FS_MATRIX) -> int: ...
def FPDFText_GetTextObject(text: PdfTextPage, index: int) -> FPDF_PAGEOBJECT: ...
def FPDFText_GetUnicode(text: PdfTextPage, index: int) -> int: ...
def FPDFTextObj_GetTextRenderMode(found: FPDF_PAGEOBJECT) -> int: ...
