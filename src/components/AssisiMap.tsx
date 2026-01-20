"use client";

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default marker icons in Next.js/Webpack
const DefaultIcon = L.icon({
    iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
    iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
    shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
    iconSize: [25, 41],
    iconAnchor: [12, 41],
    popupAnchor: [1, -34],
    shadowSize: [41, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

export type Place = {
    id: string;
    name: string;
    type: string;
    description?: string;
    coords: { lat: number; lng: number };
};

type AssisiMapProps = {
    places: Place[];
    center?: [number, number];
    zoom?: number;
    height?: string;
    onMarkerClick?: (place: Place) => void;
};

export default function AssisiMap({
    places,
    center = [43.0708, 12.6150], // Default: Assisi center
    zoom = 14,
    height = '500px',
    onMarkerClick
}: AssisiMapProps) {
    const mapRef = useRef<L.Map | null>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!containerRef.current || mapRef.current) return;

        // Initialize map
        mapRef.current = L.map(containerRef.current).setView(center, zoom);

        // Add OpenStreetMap tiles
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        }).addTo(mapRef.current);

        // Add markers for each place
        places.forEach((place) => {
            if (place.coords) {
                const marker = L.marker([place.coords.lat, place.coords.lng])
                    .addTo(mapRef.current!);

                // Create popup content
                const popupContent = `
                    <div style="min-width: 200px; font-family: system-ui, sans-serif;">
                        <h3 style="margin: 0 0 8px 0; font-size: 16px; font-weight: bold; color: #1e3a8a;">${place.name}</h3>
                        <p style="margin: 0 0 8px 0; font-size: 12px; color: #d97706; font-weight: 600;">${place.type}</p>
                        ${place.description ? `<p style="margin: 0; font-size: 13px; color: #4b5563; line-height: 1.4;">${place.description.slice(0, 150)}...</p>` : ''}
                    </div>
                `;
                marker.bindPopup(popupContent);

                if (onMarkerClick) {
                    marker.on('click', () => onMarkerClick(place));
                }
            }
        });

        // Cleanup
        return () => {
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
        };
    }, [places, center, zoom, onMarkerClick]);

    return (
        <div
            ref={containerRef}
            style={{ height, width: '100%', borderRadius: '1rem', overflow: 'hidden' }}
            className="shadow-xl border border-gray-200"
        />
    );
}
