import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon in React Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
    iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
    shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const RecenterMap = ({ sourceLat, sourceLng, destLat, destLng }) => {
    const map = useMap();

    useEffect(() => {
        if (sourceLat && sourceLng && destLat && destLng) {
            const bounds = L.latLngBounds([
                [sourceLat, sourceLng],
                [destLat, destLng]
            ]);
            map.fitBounds(bounds, { padding: [50, 50] });
        } else if (sourceLat && sourceLng) {
            map.flyTo([sourceLat, sourceLng], 13);
        } else if (destLat && destLng) {
            map.flyTo([destLat, destLng], 13);
        }
    }, [sourceLat, sourceLng, destLat, destLng, map]);

    return null;
};

const MapComponent = ({ sourceLat, sourceLng, destLat, destLng }) => {
    // Default center (e.g., New York or any default location)
    const defaultCenter = [40.7128, -74.0060];
    const center = sourceLat && sourceLng ? [sourceLat, sourceLng] : defaultCenter;

    return (
        <MapContainer center={center} zoom={13} style={{ height: '100%', width: '100%', borderRadius: '1.5rem', zIndex: 0 }}>
            <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <RecenterMap sourceLat={sourceLat} sourceLng={sourceLng} destLat={destLat} destLng={destLng} />

            {sourceLat && sourceLng && (
                <Marker position={[sourceLat, sourceLng]}>
                    <Popup>
                        Pickup Location
                    </Popup>
                </Marker>
            )}

            {destLat && destLng && (
                <Marker position={[destLat, destLng]}>
                    <Popup>
                        Dropoff Location
                    </Popup>
                </Marker>
            )}
        </MapContainer>
    );
};

export default MapComponent;
