const { geocodeLocation, searchBusinesses } = require('../services/mapsService');
const XLSX = require('xlsx');

exports.searchLeads = async (req, res) => {
    try {
        const { location, businessType, radius = 5000 } = req.body;
        if (!location?.trim()) return res.status(400).json({ error: 'Location is required' });
        if (!businessType?.trim()) return res.status(400).json({ error: 'Business type is required' });

        const geo = await geocodeLocation(location.trim());
        const leads = await searchBusinesses(geo.lat, geo.lon, businessType.trim(), parseInt(radius));

        res.json({
            leads,
            total: leads.length,
            locationName: geo.displayName,
            center: { lat: geo.lat, lon: geo.lon },
            searchParams: { location, businessType, radius }
        });
    } catch (error) {
        console.error('Lead search error:', error.message);
        res.status(500).json({ error: error.message });
    }
};

exports.exportLeadsCSV = (req, res) => {
    try {
        const { leads, filename = 'leads_export' } = req.body;
        if (!leads?.length) return res.status(400).json({ error: 'No leads to export' });

        const rows = leads.map(l => ({
            'Business Name': l.name,
            'Category': l.category,
            'Address': l.address,
            'Phone': l.phone,
            'Email': l.email,
            'Website': l.website,
            'Opening Hours': l.openingHours,
            'Facebook': l.facebook,
            'Latitude': l.lat,
            'Longitude': l.lon
        }));

        const wb = XLSX.utils.book_new();
        const ws = XLSX.utils.json_to_sheet(rows);
        XLSX.utils.book_append_sheet(wb, ws, 'Leads');
        const buf = XLSX.write(wb, { type: 'buffer', bookType: 'csv' });

        res.setHeader('Content-Type', 'text/csv');
        res.setHeader('Content-Disposition', `attachment; filename="${filename}.csv"`);
        res.send(buf);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};
