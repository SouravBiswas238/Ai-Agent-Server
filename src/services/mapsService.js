const axios = require('axios');

const geocodeLocation = async (locationName) => {
    const res = await axios.get('https://nominatim.openstreetmap.org/search', {
        params: { q: locationName, format: 'json', limit: 1, addressdetails: 1 },
        headers: { 'User-Agent': 'SmartDairy-LeadCollector/1.0 (contact@smartdairy.app)' },
        timeout: 10000
    });
    if (!res.data?.length) {
        throw new Error(`Location "${locationName}" not found. Try a more specific city name.`);
    }
    const { lat, lon, display_name } = res.data[0];
    return { lat: parseFloat(lat), lon: parseFloat(lon), displayName: display_name };
};

const buildAddress = (tags) => {
    const parts = [
        tags['addr:housenumber'],
        tags['addr:street'],
        tags['addr:suburb'],
        tags['addr:city'] || tags['addr:town'] || tags['addr:village'],
        tags['addr:postcode'],
        tags['addr:country']
    ].filter(Boolean);
    return parts.join(', ');
};

const searchBusinesses = async (lat, lon, businessType, radiusMeters = 5000) => {
    const safe = businessType.replace(/["'\\[\](){}]/g, '').trim();
    const query = `[out:json][timeout:40];
(
  node["name"~"${safe}",i](around:${radiusMeters},${lat},${lon});
  node["amenity"~"${safe}",i](around:${radiusMeters},${lat},${lon});
  node["shop"~"${safe}",i](around:${radiusMeters},${lat},${lon});
  node["leisure"~"${safe}",i](around:${radiusMeters},${lat},${lon});
  node["office"~"${safe}",i](around:${radiusMeters},${lat},${lon});
  node["craft"~"${safe}",i](around:${radiusMeters},${lat},${lon});
  way["name"~"${safe}",i](around:${radiusMeters},${lat},${lon});
  way["amenity"~"${safe}",i](around:${radiusMeters},${lat},${lon});
  way["shop"~"${safe}",i](around:${radiusMeters},${lat},${lon});
);
out center tags;`;

    const res = await axios.post('https://overpass-api.de/api/interpreter', query, {
        headers: { 'Content-Type': 'text/plain' },
        timeout: 35000
    });

    const elements = res.data.elements || [];
    const seen = new Set();
    const leads = [];


    for (const el of elements) {
        const tags = el.tags || {};
        if (!tags.name) continue;
        const key = tags.name.toLowerCase().trim();
        if (seen.has(key)) continue;
        seen.add(key);

        leads.push({
            name: tags.name,
            category: tags.amenity || tags.shop || tags.leisure || tags.office || tags.craft || 'Business',
            address: buildAddress(tags),
            phone: tags.phone || tags['contact:phone'] || tags['phone:mobile'] || '',
            email: tags.email || tags['contact:email'] || '',
            website: tags.website || tags['contact:website'] || tags.url || '',
            openingHours: tags.opening_hours || '',
            facebook: tags['contact:facebook'] || '',
            lat: el.lat ?? el.center?.lat ?? lat,
            lon: el.lon ?? el.center?.lon ?? lon,
        });

        if (leads.length >= 100) break;
    }

    return leads;
};

module.exports = { geocodeLocation, searchBusinesses };
