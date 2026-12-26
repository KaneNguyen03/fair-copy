from dataclasses import dataclass


@dataclass(frozen=True)
class Item:
    description: str
    low_pence: int
    high_pence: int
    rate: int
    hourly: bool = False


@dataclass(frozen=True)
class Supplier:
    name: str
    slug: str
    street: str
    town: str
    items: tuple[Item, ...]


@dataclass(frozen=True)
class Buyer:
    name: str
    street: str
    town: str


STATIONERY = (
    Item("A4 copier paper, 80 gsm, box of 5 reams", 2150, 3400, 20),
    Item("Ballpoint pens, blue, pack of 50", 650, 1290, 20),
    Item("Lever arch files, assorted colours, pack of 10", 1480, 2600, 20),
    Item("Desk diary 2027, week to view", 899, 1650, 20),
    Item("Toner cartridge, black, high yield", 6450, 11900, 20),
    Item("Sticky notes, 76 x 76 mm, pack of 12", 420, 980, 20),
    Item("Reference book: Office Procedures Handbook", 1899, 3499, 0),
    Item("Printed wall planner, laminated", 1150, 2200, 20),
)
PRINTING = (
    Item("Business cards, 400 gsm, box of 250", 2400, 4800, 20),
    Item("Tri-fold leaflets, A4, 1,000 copies", 9800, 18500, 20),
    Item("Saddle-stitched booklets, 24 pages", 210, 480, 0),
    Item("Roller banner with carry case", 7900, 14900, 20),
    Item("Design time, artwork changes", 3500, 6500, 20, hourly=True),
    Item("Letterheads, 120 gsm, 500 sheets", 6200, 11800, 20),
)
CATERING = (
    Item("Working lunch buffet, per person", 850, 1650, 20),
    Item("Sandwich platter, cold, serves ten", 3200, 5400, 0),
    Item("Hot breakfast rolls, per person", 450, 900, 20),
    Item("Fresh fruit bowl, serves twenty", 1800, 3200, 0),
    Item("Tea and coffee service, per person", 220, 480, 20),
    Item("Staff time, event service", 1650, 2800, 20, hourly=True),
)
FACILITIES = (
    Item("Office cleaning, scheduled visit", 9500, 18500, 20),
    Item("Window cleaning, internal and external", 7500, 16000, 20),
    Item("Washroom consumables restock", 3800, 9200, 20),
    Item("Deep clean of kitchen area", 12000, 24500, 20),
    Item("Caretaker time, out of hours", 1850, 3200, 20, hourly=True),
)
IT_SERVICES = (
    Item("Managed support, monthly fee per user", 2400, 4600, 20),
    Item("Engineer time on site", 6500, 11500, 20, hourly=True),
    Item("Laptop, 14 inch, 16 GB memory", 64900, 109900, 20),
    Item("Network switch, 24 port, managed", 18900, 42000, 20),
    Item("Backup storage, monthly fee", 1500, 4500, 20),
    Item("Cable installation, per point", 6500, 12500, 20),
)
JOINERY = (
    Item("Oak shelving unit, made to measure", 32000, 68000, 20),
    Item("Replacement fire door with frame", 41000, 79000, 20),
    Item("Joiner time", 3200, 5200, 20, hourly=True),
    Item("Skirting board, softwood, per metre", 450, 950, 20),
    Item("Kitchen worktop, laminate, fitted", 18500, 39000, 20),
)
COURIER = (
    Item("Same-day delivery, local zone", 1850, 3600, 20),
    Item("Next-day parcel service", 795, 1650, 20),
    Item("Pallet collection and delivery", 6500, 12800, 20),
    Item("Weekend delivery surcharge", 1200, 2500, 20),
    Item("Waiting time, driver", 2200, 3800, 20, hourly=True),
)
TRAINING = (
    Item("First aid at work course, per delegate", 18500, 32000, 0),
    Item("Fire marshal training, per delegate", 9500, 17500, 0),
    Item("Course workbook, printed", 1250, 2400, 0),
    Item("Trainer travel and subsistence", 4500, 12000, 20),
    Item("Coaching session, one to one", 9000, 16500, 20, hourly=True),
)
SIGNS = (
    Item("Aluminium sign panel, 600 x 400 mm", 4800, 9800, 20),
    Item("Vinyl window lettering, per square metre", 5500, 9500, 20),
    Item("Illuminated projecting sign", 68000, 129000, 20),
    Item("Fitting time, two installers", 7500, 12500, 20, hourly=True),
    Item("Safety signs, pack of 20", 2600, 5200, 20),
)
GROUNDS = (
    Item("Lawn mowing and edging, scheduled visit", 4500, 9500, 20),
    Item("Hedge cutting and removal of cuttings", 8500, 19500, 20),
    Item("Gardener time", 2200, 3600, 20, hourly=True),
    Item("Bark mulch, bulk bag", 6500, 9800, 20),
    Item("Winter gritting, car park", 9500, 18500, 20),
)

SUPPLIERS = (
    Supplier(
        "Harrowmere Office Supplies Ltd",
        "harrowmere",
        "Unit 4, Tanyard Court",
        "Harrowmere",
        STATIONERY,
    ),
    Supplier(
        "Penwick & Dale Printing Ltd", "penwickdale", "18 Ropewalk", "Penwick", PRINTING
    ),
    Supplier(
        "Northfold Catering Services Ltd",
        "northfold",
        "The Old Granary, Mill Row",
        "Northfold",
        CATERING,
    ),
    Supplier(
        "Ashgrove Facilities Management and Cleaning Services Ltd",
        "ashgrovefm",
        "2 Coopers Yard",
        "Ashgrove Wick",
        FACILITIES,
    ),
    Supplier(
        "Kestrel Lane IT Services Ltd",
        "kestrellane",
        "Suite 7, Lanthorn House",
        "Kestrelton",
        IT_SERVICES,
    ),
    Supplier("Tanbrook Joinery Ltd", "tanbrook", "Sawpit Lane", "Tanbrook", JOINERY),
    Supplier(
        "Lowmoor Courier Company Ltd",
        "lowmoorcourier",
        "Bay 3, Fieldgate Depot",
        "Lowmoor",
        COURIER,
    ),
    Supplier(
        "Silverbirch Training Partners Ltd",
        "silverbirchtraining",
        "9 Chantry Walk",
        "Silverbirch",
        TRAINING,
    ),
    Supplier(
        "Quillfield Signs, Displays and Exhibition Stands Company Ltd",
        "quillfieldsigns",
        "Wharf Studios, Canal Side",
        "Quillford",
        SIGNS,
    ),
    Supplier(
        "Fennhallow Garden Maintenance Ltd",
        "fennhallow",
        "Glebe Farm Barns",
        "Fennhallow",
        GROUNDS,
    ),
)

BUYERS = (
    Buyer("Merriwell Housing Association", "Lantern House, 40 Abbey Row", "Merriwell"),
    Buyer("Cobbleton Primary Academy Trust", "School Lane", "Cobbleton"),
    Buyer("Whitebeam Dental Practice Ltd", "61 Hazel Row", "Whitebeam Cross"),
    Buyer(
        "Thistledown Veterinary Group Ltd", "The Paddocks, Ferry Lane", "Thistledown"
    ),
    Buyer("Greyfriars Community Theatre", "12 Playhouse Yard", "Greyfriars Ford"),
    Buyer("Elmstead Property Lettings Ltd", "3 Corn Exchange Arcade", "Elmstead"),
    Buyer("Riverbank Rowing Club", "Boathouse, Towpath End", "Lower Wendling"),
    Buyer(
        "Hollinsby, Webb and Marchbank Solicitors LLP",
        "Chambers Court, 27 Bridge Street",
        "Marchbank",
    ),
    Buyer("Kilnworth Sheet Metal Ltd", "Units 10 to 12, Forge Way", "Kilnworth"),
    Buyer("Starling Yard Studios Ltd", "Starling Yard, Weaver Street", "Saltcote"),
)

BANKS = (
    "Harbourline Bank plc",
    "Westmarch Bank",
    "Copperfield Mutual Bank",
    "Greystone Commercial Bank",
)

DRAMA_PREFIXES = ("0113 496 0", "0114 496 0", "0115 496 0", "0116 496 0", "0117 496 0")

MONTHS = (
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
)

ACCENTS = ("#1f3b5c", "#7a2e2e", "#2f5d3a", "#4b3f72", "#8a5a12", "#264653")
