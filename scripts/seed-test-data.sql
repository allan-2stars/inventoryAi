-- Inventory AI Test Data
-- Generated: 2026-06-15
-- Run: docker compose exec -T db psql -U postgres -d inventory < scripts/seed-test-data.sql

-- Insert 20 test items with varied quantities, categories, and timestamps
-- Spread created_at over the past 30 days
-- Items 1-15: in stock (quantities from 2 to 50)
-- Items 16-18: out of stock (quantity = 0)
-- Items 19-20: out of stock (quantity = 0)
-- Items with quantity 1-5 are low stock: items 7, 8, 12, 14, 15

INSERT INTO items (name, location, description, sku, barcode, tags, category, note, quantity, price_cents, created_at) VALUES
('Cordless Drill 18V', 'Aisle 3, Shelf B2', 'Powerful 18V cordless drill with keyless chuck and variable speed trigger. Includes belt clip and LED work light. Compatible with all 18V battery platform.', 'TOOL-001', '202606150000001', ARRAY['power tools', 'hand tools'], 'Tools', 'Includes battery and charger', 15, 14999, NOW() - INTERVAL '1 day'),

('Heavy-Duty Utility Knife', 'Aisle 1, Shelf A4', 'Retractable utility knife with quick-change blade mechanism. Ergonomic rubber grip handle with storage compartment for 5 spare blades.', 'TOOL-042', '202606150000002', ARRAY['hand tools', 'safety'], 'Tools', 'Comes with 3 extra blades', 35, 1299, NOW() - INTERVAL '2 days'),

('Industrial Extension Cord 50ft', 'Aisle 2, Shelf C1', 'Heavy-duty 12-gauge extension cord rated for 20 amps. Outdoor-rated SJTW jacket with lighted end indicator. 50-foot length with 3 outlets.', 'ELEC-017', '202606150000003', ARRAY['electrical', 'safety'], 'Electrical', '50ft, 12-gauge, outdoor rated', 20, 4499, NOW() - INTERVAL '3 days'),

('LED Shop Light 4ft', 'Aisle 2, Shelf D3', 'Linkable 4ft LED shop light producing 4000 lumens at 5000K daylight color temperature. Flush mount or hang with included chains. ENERGY STAR certified.', 'ELEC-088', '202606150000004', ARRAY['electrical', 'supplies'], 'Electrical', 'Daisy-chain up to 6 lights', 12, 2999, NOW() - INTERVAL '5 days'),

('Brass Ball Valve 3/4"', 'Aisle 4, Shelf A1', 'Full-port 3/4-inch brass ball valve with chrome-plated handle. Rated for 600 WOG. Lead-free compliant for potable water applications.', 'PLUM-033', '202606150000005', ARRAY['plumbing', 'hardware'], 'Plumbing', 'Lead-free, full port', 45, 879, NOW() - INTERVAL '7 days'),

('PVC Pipe Schedule 40 10ft', 'Aisle 4, Shelf C2', '10-foot section of Schedule 40 PVC pipe, 1-inch diameter. Suitable for drainage, irrigation, and low-pressure applications. NSF approved.', 'PLUM-056', '202606150000006', ARRAY['plumbing', 'supplies'], 'Plumbing', 'Sold per 10ft piece', 30, 599, NOW() - INTERVAL '8 days'),

('Safety Glasses Anti-Fog', 'Aisle 5, Shelf B3', 'ANSI Z87.1 rated safety glasses with anti-fog coating and scratch-resistant lenses. Wraparound design provides full peripheral protection. Clear lenses.', 'SAFE-001', '202606150000007', ARRAY['safety', 'supplies'], 'Safety', 'Bulk pack of 12 pairs', 5, 2499, NOW() - INTERVAL '9 days'),

('Work Gloves Large', 'Aisle 5, Shelf A2', 'Premium large-size work gloves with reinforced palm and knuckle padding. Breathable spandex back with TPR impact protection. Machine washable.', 'SAFE-022', '202606150000008', ARRAY['safety', 'hand tools'], 'Safety', 'Size L, machine washable', 4, 1899, NOW() - INTERVAL '10 days'),

('Hard Hat Type I', 'Aisle 5, Shelf C1', 'Type I industrial hard hat with 6-point nylon suspension. Meets ANSI Z89.1 standards. Available with accessory slots for face shields and ear muffs.', 'SAFE-045', '202606150000009', ARRAY['safety', 'supplies'], 'Safety', 'ANSI Z89.1 rated', 25, 1599, NOW() - INTERVAL '11 days'),

('Stainless Steel Hex Bolts M8x1.25', 'Aisle 6, Shelf A4', 'Grade 316 stainless steel hex bolts, M8x1.25 thread, 30mm length. Corrosion resistant for marine and outdoor applications. Includes flat washers.', 'HARD-001', '202606150000010', ARRAY['hardware'], 'Hardware', 'Pack of 50 with washers', 50, 799, NOW() - INTERVAL '12 days'),

('Heavy-Duty Shelf Brackets 12"', 'Aisle 6, Shelf B1', 'Pair of 12-inch heavy-duty steel shelf brackets rated for 150 lbs each. Powder-coated black finish with triangle support gusset. Includes mounting screws.', 'HARD-023', '202606150000011', ARRAY['hardware'], 'Hardware', 'Sold as pair with hardware', 18, 1399, NOW() - INTERVAL '14 days'),

('Box of #2 Phillips Screws 1-1/4"', 'Aisle 6, Shelf C3', '5-lb bulk box of #2 Phillips flat-head wood screws, 1-1/4 inch length. Square drive compatible with coarse thread for quick driving.', 'HARD-067', '202606150000012', ARRAY['hardware', 'hand tools'], 'Hardware', 'Bulk 5lb box, approx 400 screws', 3, 2199, NOW() - INTERVAL '15 days'),

('Shipping Tape 3" x 110yd', 'Aisle 7, Shelf A2', 'Clear acrylic shipping carton sealing tape, 3 inches wide by 110 yards long. High-tack adhesive bonds to corrugated boxes. 6 rolls per case.', 'PACK-001', '202606150000013', ARRAY['packaging', 'supplies'], 'Packaging Materials', 'Case of 6 rolls', 22, 2899, NOW() - INTERVAL '17 days'),

('Bubble Wrap Roll 12" x 175ft', 'Aisle 7, Shelf B1', 'Perforated small-bubble cushioning wrap, 12 inches wide by 175 feet long. Lightweight protection for fragile items. Each sheet perforated every 12 inches.', 'PACK-044', '202606150000014', ARRAY['packaging', 'supplies'], 'Packaging Materials', 'Perforated every 12 inches', 2, 2199, NOW() - INTERVAL '18 days'),

('All-Purpose Cleaner 32oz', 'Aisle 8, Shelf A3', 'Concentrated all-purpose industrial cleaner suitable for most surfaces. Dilutable up to 1:64 ratio. Biodegradable formula with pleasant citrus scent.', 'CLEAN-011', '202606150000015', ARRAY['cleaning', 'supplies'], 'Cleaning Supplies', 'Concentrate, makes up to 20 gallons', 2, 849, NOW() - INTERVAL '20 days'),

('Industrial Paper Towels (Case)', 'Aisle 8, Shelf B2', 'Case of 12 rolls of industrial-grade paper towels with 2-ply embossed sheets. 800 sheets per roll. High absorbency for heavy-duty cleaning tasks.', 'CLEAN-033', '202606150000016', ARRAY['cleaning', 'supplies'], 'Cleaning Supplies', 'Case of 12 rolls', 0, 3499, NOW() - INTERVAL '22 days'),

('Staples 1/4" (5000-pack)', 'Aisle 9, Shelf A1', 'Standard 1/4-inch chisel-point staples compatible with most office staplers. Box of 5000 staples in 5 reusable strips of 1000. Premium steel construction.', 'OFFC-001', '202606150000017', ARRAY['office', 'supplies'], 'Office Supplies', '5000 per box', 0, 499, NOW() - INTERVAL '24 days'),

('Ballpoint Pens Blue (Box of 12)', 'Aisle 9, Shelf A3', 'Medium-point 1.0mm blue ballpoint pens with comfortable rubberized grip. Smooth-writing oil-based ink. Box of 12 pens in blister-free packaging.', 'OFFC-022', '202606150000018', ARRAY['office', 'supplies'], 'Office Supplies', 'Medium point, box of 12', 0, 699, NOW() - INTERVAL '26 days'),

('Angle Grinder 4-1/2"', 'Aisle 3, Shelf C3', 'Powerful 7.5-amp angle grinder with 4-1/2 inch wheel capacity. Features spindle lock for easy wheel changes and two-position side handle. Includes grinding wheel and guard.', 'TOOL-113', '202606150000019', ARRAY['power tools', 'hand tools'], 'Tools', 'Includes grinding wheel and wrench', 8, 5999, NOW() - INTERVAL '28 days'),

('Digital Multimeter Auto-Ranging', 'Aisle 2, Shelf B1', 'Auto-ranging digital multimeter measuring AC/DC voltage, current, resistance, capacitance, frequency, and continuity. True RMS with CAT III 600V safety rating. Backlit LCD display.', 'ELEC-134', '202606150000020', ARRAY['electrical', 'hand tools'], 'Electrical', 'CAT III 600V rated', 6, 7999, NOW() - INTERVAL '30 days');
