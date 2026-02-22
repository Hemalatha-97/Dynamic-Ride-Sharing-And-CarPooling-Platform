import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix Leaflet default icon issue in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Component to update map view bounds based on markers
const MapUpdater = ({ source, destination }) => {
    const map = useMap();

    useEffect(() => {
        if (source && destination) {
            const bounds = L.latLngBounds([source, destination]);
            map.fitBounds(bounds, { padding: [50, 50] });
        } else if (source) {
            map.flyTo(source, 13);
        } else if (destination) {
            map.flyTo(destination, 13);
        }
    }, [source, destination, map]);

    return null;
};

const RouteMap = ({ sourceLat, sourceLng, destLat, destLng, className }) => {
    // Default center (India) if no coords
    const defaultCenter = [20.5937, 78.9629];
    const defaultZoom = 5;

    const sourcePos = sourceLat && sourceLng ? [sourceLat, sourceLng] : null;
    const destPos = destLat && destLng ? [destLat, destLng] : null;

    return (
        <div className={`h-64 w-full rounded-xl overflow-hidden border border-slate-200 shadow-inner ${className}`}>
            <MapContainer
                center={defaultCenter}
                zoom={defaultZoom}
                scrollWheelZoom={false}
                className="h-full w-full"
            >
                <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />

                {sourcePos && (
                    <Marker position={sourcePos}>
                        <Popup>Pickup Location</Popup>
                    </Marker>
                )}

                {destPos && (
                    <Marker position={destPos}>
                        <Popup>Drop Location</Popup>
                    </Marker>
                )}

                <MapUpdater source={sourcePos} destination={destPos} />
            </MapContainer>
        </div>
    );
};

export default RouteMap;
