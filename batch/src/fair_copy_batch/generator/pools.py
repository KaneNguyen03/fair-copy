from dataclasses import dataclass


def counts(*values: int) -> tuple[int, ...]:
    return tuple(value * 1000 for value in values)


def hours(low: int, high: int) -> tuple[int, ...]:
    return tuple(range(low * 1000, high * 1000 + 1, 500))


ONE = counts(1)
ONE_OR_TWO = counts(1, 1, 2)
FEW = counts(1, 2, 3)
SOME = counts(1, 2, 3, 4)
PACKS = counts(1, 2, 3, 4, 5, 6)
BOXES = counts(1, 2, 3, 4, 5, 6, 8, 10)
PEOPLE = counts(*range(8, 61))
DELEGATES = counts(*range(4, 13))
USERS = counts(*range(5, 41))
METRES = counts(*range(6, 41))
AREAS = counts(*range(2, 13))


@dataclass(frozen=True)
class Item:
    description: str
    low_pence: int
    high_pence: int
    rate: int
    quantities: tuple[int, ...]


@dataclass(frozen=True)
class Supplier:
    name: str
    slug: str
    street: str
    town: str
    vat: str
    items: tuple[Item, ...]


@dataclass(frozen=True)
class Buyer:
    name: str
    street: str
    town: str
    vat: str


STATIONERY = (
    Item("A4 copier paper, 80 gsm, box of 5 reams", 2150, 3400, 20, BOXES),
    Item("Ballpoint pens, blue, pack of 50", 650, 1290, 20, SOME),
    Item("Lever arch files, assorted colours, pack of 10", 1480, 2600, 20, PACKS),
    Item("Desk diary, week to view", 899, 1650, 20, counts(1, 2, 3, 4, 6, 8, 10)),
    Item("Toner cartridge, black, high yield", 6450, 11900, 20, SOME),
    Item("Sticky notes, 76 x 76 mm, pack of 12", 420, 980, 20, BOXES),
    Item("Reference book: Office Procedures Handbook", 1899, 3499, 0, ONE_OR_TWO),
    Item("Printed wall planner, laminated", 1150, 2200, 20, FEW),
    Item("Envelopes, DL, white, box of 500", 1250, 2400, 20, PACKS),
    Item("Highlighter pens, assorted, pack of 10", 390, 850, 20, PACKS),
    Item("Whiteboard markers, pack of 4", 280, 620, 20, BOXES),
    Item("Stapler, full strip, metal", 850, 1900, 20, SOME),
    Item("Staples, standard, box of 5,000", 120, 290, 20, BOXES),
    Item("Hole punch, two hole, heavy duty", 1450, 3200, 20, ONE_OR_TWO),
    Item("Archive storage boxes, pack of 10", 1800, 3400, 20, PACKS),
    Item("Laser labels, A4, 21 per sheet, 100 sheets", 1100, 2300, 20, PACKS),
    Item("Ring binders, A4, pack of 10", 1200, 2400, 20, PACKS),
    Item("Desk organiser, mesh", 750, 1600, 20, PACKS),
    Item("Shredder bags, pack of 50", 1800, 3200, 20, FEW),
    Item("Pocket dictionary, English, paperback", 799, 1299, 0, SOME),
    Item("Notebooks, A5, hardback, ruled, pack of 5", 1150, 2200, 20, PACKS),
    Item("Correction tape, pack of 10", 650, 1400, 20, SOME),
)
PRINTING = (
    Item("Business cards, 400 gsm, box of 250", 2400, 4800, 20, BOXES),
    Item("Tri-fold leaflets, A4, 1,000 copies", 9800, 18500, 0, counts(1, 2, 3, 5)),
    Item("Saddle-stitched booklets, 24 pages", 210, 480, 0, counts(50, 100, 250, 500)),
    Item("Roller banner with carry case", 7900, 14900, 20, FEW),
    Item("Design time, artwork changes", 3500, 6500, 20, hours(1, 6)),
    Item("Letterheads, 120 gsm, 500 sheets", 6200, 11800, 20, SOME),
    Item("Flyers, A5, 2,500 copies", 6900, 12900, 0, ONE_OR_TWO),
    Item("Posters, A2, gloss, 50 copies", 7500, 14500, 20, FEW),
    Item("Compliment slips, 1,000", 4800, 8900, 20, ONE_OR_TWO),
    Item("Brochures, A4, 12 pages, 500 copies", 42000, 79000, 0, ONE_OR_TWO),
    Item("Printed envelopes, DL, 1,000", 7800, 14500, 20, FEW),
    Item("Duplicate pads, A5, 50 sets", 1050, 1950, 20, counts(5, 10, 20, 25)),
    Item("Presentation folders, printed, 250", 24000, 42000, 20, ONE_OR_TWO),
    Item("Vinyl stickers, die-cut, 500", 6500, 12000, 20, ONE_OR_TWO),
    Item("Wall calendars, printed, 100 copies", 29000, 52000, 20, ONE),
    Item("Paperback books, 120 pages, 100 copies", 69000, 125000, 0, ONE),
    Item("Roll labels, printed, 1,000", 3800, 7200, 20, FEW),
    Item("Foamboard display panel, A1", 2900, 5500, 20, PACKS),
    Item("Pull-up banner, replacement graphic", 4500, 8900, 20, FEW),
    Item("Window poster, A1", 2200, 4200, 20, PACKS),
    Item("Booklets, A5, 8 pages, 250 copies", 14500, 26000, 0, FEW),
    Item("Leaflets, A5, single sided, 5,000 copies", 11500, 19500, 0, ONE_OR_TWO),
)
CATERING = (
    Item("Working lunch buffet, per person", 850, 1650, 20, PEOPLE),
    Item("Sandwich platter, cold, serves ten", 3200, 5400, 20, PACKS),
    Item("Hot breakfast rolls, per person", 450, 900, 20, PEOPLE),
    Item("Fresh fruit bowl, serves twenty", 1800, 3200, 20, FEW),
    Item("Tea and coffee service, per person", 220, 480, 20, PEOPLE),
    Item("Staff time, event service", 1650, 2800, 20, hours(3, 10)),
    Item("Hot fork buffet, per person", 1450, 2600, 20, PEOPLE),
    Item("Afternoon tea with scones, per person", 950, 1750, 20, PEOPLE),
    Item("Canapés, six per person", 1100, 1950, 20, PEOPLE),
    Item("Soup and bread, per person", 550, 950, 20, PEOPLE),
    Item("Vegetarian lunch box, per person", 750, 1250, 20, PEOPLE),
    Item("Celebration cake, serves forty", 6500, 12000, 20, ONE_OR_TWO),
    Item("Bottled water, still, case of 24", 950, 1650, 20, PACKS),
    Item("Fruit juice, jug of 2 litres", 550, 950, 20, AREAS),
    Item("Pastries and biscuits, per person", 280, 550, 20, PEOPLE),
    Item("Crockery and cutlery hire, per person", 120, 280, 20, PEOPLE),
    Item("Linen tablecloth hire", 750, 1450, 20, AREAS),
    Item("Chef time, on site", 2400, 3800, 20, hours(3, 8)),
    Item("Delivery and collection, local", 2500, 4500, 20, ONE),
    Item("Cheese board, serves twenty", 4500, 7800, 20, ONE_OR_TWO),
    Item("Waste removal after event", 3500, 6500, 20, ONE),
)
FACILITIES = (
    Item("Office cleaning, scheduled visit", 9500, 18500, 20, counts(4, 5, 8, 10, 20)),
    Item("Window cleaning, internal and external", 7500, 16000, 20, ONE_OR_TWO),
    Item("Washroom consumables restock", 3800, 9200, 20, SOME),
    Item("Deep clean of kitchen area", 12000, 24500, 20, ONE_OR_TWO),
    Item("Caretaker time, out of hours", 1850, 3200, 20, hours(2, 12)),
    Item("Carpet cleaning, per room", 4500, 8500, 20, counts(1, 2, 3, 4, 6, 8)),
    Item("Sanitary bin service, per unit", 450, 950, 20, AREAS),
    Item("Pest control inspection", 6500, 12500, 20, ONE),
    Item("Hard floor scrub and polish", 9500, 19500, 20, ONE_OR_TWO),
    Item("General waste collection, per lift", 1800, 3200, 20, counts(4, 5, 8, 9)),
    Item("Confidential waste sack, collected", 650, 1200, 20, counts(2, 4, 6, 10, 20)),
    Item("Hand towels, case of 3,000", 2400, 3900, 20, PACKS),
    Item("Toilet rolls, case of 36", 1800, 2900, 20, PACKS),
    Item("Hand soap refill, 5 litres", 950, 1800, 20, SOME),
    Item("Bin liners, heavy duty, roll of 50", 650, 1250, 20, BOXES),
    Item("Floor cleaner, concentrate, 5 litres", 1150, 2100, 20, SOME),
    Item("Gutter clearing, single storey", 9500, 17500, 20, ONE),
    Item(
        "Light bulb replacement, per fitting", 1200, 2400, 20, counts(1, 2, 3, 4, 6, 10)
    ),
    Item("Graffiti removal, per square metre", 2500, 4500, 20, AREAS),
    Item("Key holding and alarm response, monthly", 3500, 6500, 20, ONE),
    Item("Cleaner time, additional hours", 1500, 2400, 20, hours(1, 8)),
)
IT_SERVICES = (
    Item("Managed support, monthly fee per user", 2400, 4600, 20, USERS),
    Item("Engineer time on site", 6500, 11500, 20, hours(1, 8)),
    Item("Laptop, 14 inch, 16 GB memory", 64900, 109900, 20, SOME),
    Item("Network switch, 24 port, managed", 18900, 42000, 20, ONE_OR_TWO),
    Item("Backup storage, monthly fee", 1500, 4500, 20, ONE),
    Item("Cable installation, per point", 6500, 12500, 20, counts(*range(1, 13))),
    Item("Monitor, 24 inch", 12900, 21900, 20, PACKS),
    Item("Docking station, USB-C", 11900, 21900, 20, PACKS),
    Item("Wireless access point", 14900, 28900, 20, SOME),
    Item("Keyboard and mouse set, wireless", 2900, 5900, 20, BOXES),
    Item("Email security filtering, per user", 150, 450, 20, USERS),
    Item("Firewall subscription, annual", 39000, 89000, 20, ONE),
    Item("Remote support time", 4500, 8500, 20, hours(1, 4)),
    Item("Data recovery, single drive", 29000, 75000, 20, ONE),
    Item("Laptop set-up and data transfer", 4500, 9500, 20, SOME),
    Item("Uninterruptible power supply, 1500 VA", 34900, 59900, 20, ONE),
    Item("Network printer, A4 colour", 39900, 79900, 20, ONE),
    Item("Domain name renewal, two years", 2400, 4800, 20, ONE),
    Item("Hosted telephone line, monthly fee", 1200, 2400, 20, counts(*range(2, 21))),
    Item("Server health check", 29000, 59000, 20, ONE),
    Item("Headset, USB, noise cancelling", 4900, 11900, 20, BOXES),
)
JOINERY = (
    Item("Oak shelving unit, made to measure", 32000, 68000, 20, ONE_OR_TWO),
    Item("Replacement fire door with frame", 41000, 79000, 20, FEW),
    Item("Joiner time", 3200, 5200, 20, hours(2, 16)),
    Item("Skirting board, softwood, per metre", 450, 950, 20, METRES),
    Item("Kitchen worktop, laminate, fitted", 18500, 39000, 20, ONE_OR_TWO),
    Item("Door ironmongery set, lever handles", 2400, 5800, 20, PACKS),
    Item("Architrave, softwood, per metre", 350, 750, 20, METRES),
    Item("Built-in wardrobe, two doors", 89000, 165000, 20, ONE),
    Item("Window sill, hardwood, fitted", 6500, 12500, 20, SOME),
    Item("Door closer, overhead, fitted", 6500, 12500, 20, PACKS),
    Item("Stair handrail, oak, per metre", 4500, 8500, 20, counts(*range(2, 9))),
    Item("Replacement cupboard doors", 4500, 9500, 20, counts(*range(2, 11))),
    Item("Desk, made to measure", 45000, 98000, 20, ONE_OR_TWO),
    Item("Reception counter, laminate finish", 180000, 320000, 20, ONE),
    Item("Boxing-in of pipework, per metre", 2800, 5500, 20, PACKS),
    Item("Lock change, five-lever mortice", 6500, 11500, 20, SOME),
    Item("Easing and adjusting doors", 3500, 6500, 20, PACKS),
    Item("Plywood sheet, 18 mm", 4200, 6800, 20, BOXES),
    Item("Decking boards, softwood, per metre", 650, 1200, 20, METRES),
    Item("Removal of joinery offcuts", 4500, 8500, 20, ONE),
    Item("Notice board, framed, cork", 7500, 14500, 20, FEW),
)
COURIER = (
    Item("Same-day delivery, local zone", 1850, 3600, 20, counts(*range(1, 13))),
    Item("Next-day parcel service", 795, 1650, 20, counts(1, 2, 4, 5, 8, 10, 15, 25)),
    Item("Pallet collection and delivery", 6500, 12800, 20, SOME),
    Item("Saturday delivery surcharge", 1200, 2500, 20, SOME),
    Item("Waiting time, driver", 2200, 3800, 20, (500, *hours(1, 3))),
    Item("Document courier, same day", 2400, 4800, 20, PACKS),
    Item("Timed delivery before noon", 1650, 2950, 20, PACKS),
    Item("Van and driver, half day", 14500, 24500, 20, ONE_OR_TWO),
    Item("Van and driver, full day", 26500, 42000, 20, ONE_OR_TWO),
    Item("Fuel surcharge, per consignment", 350, 950, 20, counts(*range(1, 11))),
    Item("Large parcel, over 30 kg", 2400, 4600, 20, PACKS),
    Item("Proof of delivery, signed copy", 150, 350, 20, counts(1, 2, 5, 10, 20)),
    Item("Collection from second address", 950, 1850, 20, PACKS),
    Item("Return journey, same day", 1450, 2850, 20, SOME),
    Item("Packaging, double-wall box", 250, 650, 20, counts(1, 2, 5, 10, 20)),
    Item("Bubble wrap, roll of 50 metres", 1450, 2600, 20, SOME),
    Item("Archive box removal to storage", 450, 950, 20, counts(5, 10, 20, 30, 50)),
    Item("Two-person delivery", 6500, 11500, 20, FEW),
    Item("Out-of-area mileage, per mile", 120, 250, 20, counts(10, 15, 20, 30, 40, 60)),
    Item("Fragile item handling", 350, 950, 20, PACKS),
    Item("Redelivery after failed attempt", 650, 1250, 20, FEW),
)
TRAINING = (
    Item("First aid at work course, per delegate", 18500, 32000, 20, DELEGATES),
    Item("Fire marshal training, per delegate", 9500, 17500, 20, DELEGATES),
    Item("Course handbook, bound, per delegate", 1250, 2400, 0, DELEGATES),
    Item("Trainer travel and subsistence", 4500, 12000, 20, FEW),
    Item("Coaching session, one to one", 9000, 16500, 20, hours(1, 3)),
    Item("Manual handling course, per delegate", 6500, 11500, 20, DELEGATES),
    Item("Emergency first aid course, per delegate", 8500, 14500, 20, DELEGATES),
    Item("Health and safety awareness, per delegate", 7500, 13500, 20, DELEGATES),
    Item("Mental health first aid, per delegate", 22500, 32500, 20, DELEGATES),
    Item("Food hygiene course, per delegate", 4500, 8500, 20, DELEGATES),
    Item("Customer service workshop, half day", 45000, 85000, 20, ONE_OR_TWO),
    Item("Leadership workshop, full day", 95000, 165000, 20, ONE),
    Item("Course certificate, reissued", 1500, 2500, 20, SOME),
    Item("Trainer day rate, bespoke course", 65000, 110000, 20, FEW),
    Item("Course design and preparation time", 5500, 9500, 20, hours(2, 12)),
    Item("Refresher course, half day, per delegate", 4500, 8500, 20, DELEGATES),
    Item("Assessment and feedback, per delegate", 3500, 6500, 20, DELEGATES),
    Item("Delegate refreshments, per day", 650, 1250, 20, DELEGATES),
    Item("Projector and screen hire, per day", 6500, 12500, 20, ONE_OR_TWO),
    Item("Pocket guide to fire safety, paperback", 650, 1150, 0, DELEGATES),
    Item("Fire extinguisher practical session", 35000, 65000, 20, ONE),
    Item("Team coaching session, six people", 45000, 80000, 20, ONE_OR_TWO),
)
SIGNS = (
    Item("Aluminium sign panel, 600 x 400 mm", 4800, 9800, 20, PACKS),
    Item("Vinyl window lettering, per square metre", 5500, 9500, 20, PACKS),
    Item("Illuminated projecting sign", 68000, 129000, 20, ONE),
    Item("Fitting time, two installers", 7500, 12500, 20, hours(1, 8)),
    Item("Safety signs, pack of 20", 2600, 5200, 20, SOME),
    Item("Fascia sign, aluminium composite, 3 metres", 85000, 165000, 20, ONE),
    Item("Door plaque, brushed steel", 3500, 7500, 20, PACKS),
    Item("Directional sign post, two arms", 28000, 52000, 20, ONE_OR_TWO),
    Item("Fire exit signs, photoluminescent, pack of 10", 2400, 4800, 20, SOME),
    Item("Wall graphic, printed vinyl, per square metre", 3500, 6500, 20, AREAS),
    Item("Frosted window film, per square metre", 3800, 6900, 20, AREAS),
    Item("A-board pavement sign", 12900, 21900, 20, ONE_OR_TWO),
    Item("Car park sign, reflective, 600 x 450 mm", 6500, 12500, 20, PACKS),
    Item("Pop-up exhibition stand, 3 x 3 panels", 89000, 165000, 20, ONE),
    Item("Exhibition graphics, replacement panels", 35000, 65000, 20, ONE),
    Item("PVC banner with eyelets, per square metre", 1800, 3500, 20, AREAS),
    Item("Acrylic notice board", 9500, 17500, 20, SOME),
    Item("Removal of old signage", 9500, 25000, 20, ONE),
    Item("Site survey and measuring", 7500, 14500, 20, ONE),
    Item("Design time, sign artwork", 3500, 6500, 20, hours(1, 4)),
    Item("Room number signs, engraved", 900, 1800, 20, counts(4, 6, 8, 10, 12, 20)),
    Item("Hoarding panels, printed, per panel", 8500, 15500, 20, counts(*range(2, 11))),
)
GROUNDS = (
    Item("Lawn mowing and edging, scheduled visit", 4500, 9500, 20, counts(1, 2, 4, 5)),
    Item("Hedge cutting and removal of cuttings", 8500, 19500, 20, ONE_OR_TWO),
    Item("Gardener time", 2200, 3600, 20, hours(2, 16)),
    Item("Bark mulch, bulk bag", 6500, 9800, 20, SOME),
    Item("Car park sweeping", 9500, 18500, 20, ONE_OR_TWO),
    Item("Litter picking, grounds and car park", 3500, 7500, 20, counts(1, 2, 4, 5)),
    Item("Weed control, hard surfaces", 6500, 14500, 20, ONE_OR_TWO),
    Item(
        "Pressure washing, per square metre", 300, 650, 20, counts(20, 30, 40, 60, 80)
    ),
    Item("Topsoil, bulk bag", 7500, 11500, 20, FEW),
    Item("Green waste removal, per load", 9500, 16500, 20, ONE_OR_TWO),
    Item("Tree pruning, small trees", 12500, 28500, 20, ONE_OR_TWO),
    Item("Border maintenance, scheduled visit", 3500, 7500, 20, SOME),
    Item("Fence panel replacement, fitted", 7500, 13500, 20, PACKS),
    Item("Decorative gravel, bulk bag", 8500, 12500, 20, FEW),
    Item("Verge grass cutting, per visit", 3500, 6500, 20, SOME),
    Item("Raised bed construction, timber", 35000, 65000, 20, ONE),
    Item("Path edging, per metre", 1800, 3500, 20, counts(4, 6, 8, 10, 12, 20)),
    Item("Lawn feed and weed treatment", 4500, 9500, 20, ONE_OR_TWO),
    Item("Planter maintenance, per planter", 1500, 3500, 20, AREAS),
    Item("Patio cleaning and sealing", 18500, 39000, 20, ONE),
    Item("Pond clearing", 14500, 28500, 20, ONE),
    Item("Machinery transport charge", 2500, 4500, 20, ONE),
)

SUPPLIERS = (
    Supplier(
        "Harrowmere Office Supplies Ltd",
        "harrowmere",
        "Unit 4, Tanyard Court",
        "Harrowmere",
        "502636866",
        STATIONERY,
    ),
    Supplier(
        "Penwick & Dale Printing Ltd",
        "penwickdale",
        "18 Ropewalk",
        "Penwick",
        "524726153",
        PRINTING,
    ),
    Supplier(
        "Northfold Catering Services Ltd",
        "northfold",
        "The Old Granary, Mill Row",
        "Northfold",
        "983535093",
        CATERING,
    ),
    Supplier(
        "Ashgrove Facilities Management and Cleaning Services Ltd",
        "ashgrovefm",
        "2 Coopers Yard",
        "Ashgrove Wick",
        "743345340",
        FACILITIES,
    ),
    Supplier(
        "Kestrel Lane IT Services Ltd",
        "kestrellane",
        "Suite 7, Lanthorn House",
        "Kestrelton",
        "400919478",
        IT_SERVICES,
    ),
    Supplier(
        "Tanbrook Joinery Ltd",
        "tanbrook",
        "Sawpit Lane",
        "Tanbrook",
        "778371386",
        JOINERY,
    ),
    Supplier(
        "Lowmoor Courier Company Ltd",
        "lowmoorcourier",
        "Bay 3, Fieldgate Depot",
        "Lowmoor",
        "364002196",
        COURIER,
    ),
    Supplier(
        "Silverbirch Training Partners Ltd",
        "silverbirchtraining",
        "9 Chantry Walk",
        "Silverbirch",
        "253615370",
        TRAINING,
    ),
    Supplier(
        "Quillfield Signs, Displays and Exhibition Stands Company Ltd",
        "quillfieldsigns",
        "Wharf Studios, Canal Side",
        "Quillford",
        "992727766",
        SIGNS,
    ),
    Supplier(
        "Fennhallow Garden Maintenance Ltd",
        "fennhallow",
        "Glebe Farm Barns",
        "Fennhallow",
        "571315555",
        GROUNDS,
    ),
)

BUYERS = (
    Buyer(
        "Merriwell Housing Association",
        "Lantern House, 40 Abbey Row",
        "Merriwell",
        "870846888",
    ),
    Buyer("Cobbleton Primary Academy Trust", "School Lane", "Cobbleton", "604633659"),
    Buyer(
        "Whitebeam Dental Practice Ltd", "61 Hazel Row", "Whitebeam Cross", "351422585"
    ),
    Buyer(
        "Thistledown Veterinary Group Ltd",
        "The Paddocks, Ferry Lane",
        "Thistledown",
        "201692982",
    ),
    Buyer(
        "Greyfriars Community Theatre",
        "12 Playhouse Yard",
        "Greyfriars Ford",
        "121539984",
    ),
    Buyer(
        "Elmstead Property Lettings Ltd",
        "3 Corn Exchange Arcade",
        "Corvenhurst",
        "150951573",
    ),
    Buyer(
        "Riverbank Rowing Club", "Boathouse, Towpath End", "Lower Wendling", "911636637"
    ),
    Buyer(
        "Hollinsby, Webb and Marchbank Solicitors LLP",
        "Chambers Court, 27 Bridge Street",
        "Marchbank",
        "139633648",
    ),
    Buyer(
        "Kilnworth Sheet Metal Ltd",
        "Units 10 to 12, Forge Way",
        "Kilnworth",
        "451322190",
    ),
    Buyer(
        "Starling Yard Studios Ltd",
        "Starling Yard, Weaver Street",
        "Saltcote",
        "208277365",
    ),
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
