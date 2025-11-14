/**
 * Main Application Module for Palm Springs Flood Zone Map
 */

import Alpine from 'alpinejs';
import maplibregl from 'maplibre-gl';
import { initializeMap, toggleLayerVisibility } from './mapUtils.mjs';

window.maplibregl = maplibregl;

window.floodMap = {
    map: null,
    loading: true,
    error: null,
    showLegend: true,
    marker: null,
    showMarker: false,
    markerCoords: null,
    locationMarkers: [],
    searchResults: [],
    showResults: false,
    searchQuery: '',
    useHybridMap: false,
    layers: {
        'flood-zones': true,
        'buildings-3d': true,
        'contours': true
    },

    async init() {
        try {
            await this.initializeMap();
        } catch (error) {
            this.handleError(error);
        }
    },

    async initializeMap() {
        this.loading = true;
        
        const callbacks = {
            onLoad: () => {
                this.loading = false;
            },
            onError: (error) => {
                this.handleError(error);
            }
        };

        this.map = await initializeMap('map', callbacks);
        this.setupKeyboardControls();
        this.setupResizeHandler();
        this.initializeMarker();
        this.addLocationMarkers();
    },

    addLocationMarkers() {
        // Define location markers
        const locations = [
            { 
                name: 'Home1', 
                lng: -116.490753, 
                lat: 33.843641,
                color: '#3B82F6' // blue
            },
            { 
                name: 'Home2', 
                lng: -116.476060, 
                lat: 33.799637,
                color: '#10B981' // green
            },
            { 
                name: 'Salt-Sea', 
                lng: -116.142742, 
                lat: 33.646923,
                color: '#A855F7' // purple
            }
        ];

        // Create and add markers for each location
        locations.forEach(location => {
            // Create a custom marker element
            const el = document.createElement('div');
            el.className = 'location-marker';
            el.style.cssText = `
                background-color: ${location.color};
                width: 30px;
                height: 30px;
                border-radius: 50% 50% 50% 0;
                transform: rotate(-45deg);
                border: 3px solid white;
                box-shadow: 0 4px 6px rgba(0, 0, 0, 0.3);
                cursor: pointer;
            `;

            // Create popup
            const popup = new maplibregl.Popup({ 
                offset: 25,
                closeButton: false,
                closeOnClick: false
            }).setHTML(`<div style="font-weight: 600; color: ${location.color};">${location.name}</div>`);

            // Create marker
            const marker = new maplibregl.Marker({ 
                element: el,
                anchor: 'bottom'
            })
                .setLngLat([location.lng, location.lat])
                .setPopup(popup)
                .addTo(this.map);

            // Show popup on hover
            el.addEventListener('mouseenter', () => marker.togglePopup());
            el.addEventListener('mouseleave', () => marker.togglePopup());

            this.locationMarkers.push(marker);
        });
    },

    initializeMarker() {
        // Get map center for initial marker position
        const center = this.map.getCenter();
        
        // Create draggable marker
        this.marker = new maplibregl.Marker({ draggable: true })
            .setLngLat([center.lng, center.lat]);
        
        // Set up drag event handler
        this.marker.on('dragend', () => {
            const lngLat = this.marker.getLngLat();
            this.markerCoords = {
                lng: lngLat.lng.toFixed(6),
                lat: lngLat.lat.toFixed(6)
            };
        });
        
        // Don't add to map yet - wait for user to toggle it on
    },

    toggleMarker() {
        if (!this.map || !this.marker) return;
        
        this.showMarker = !this.showMarker;
        
        if (this.showMarker) {
            // Add marker at current map center
            const center = this.map.getCenter();
            this.marker.setLngLat([center.lng, center.lat]).addTo(this.map);
            
            // Update coordinates display
            this.markerCoords = {
                lng: center.lng.toFixed(6),
                lat: center.lat.toFixed(6)
            };
        } else {
            // Remove marker from map
            this.marker.remove();
            this.markerCoords = null;
        }
    },

    toggleLayer(layerType) {
        if (!this.map) return;
        
        this.layers[layerType] = !this.layers[layerType];
        toggleLayerVisibility(this.map, layerType, this.layers[layerType]);
    },

    flyTo(lng, lat) {
        if (!this.map) return;
        
        this.map.flyTo({
            center: [lng, lat],
            zoom: 17,
            pitch: 60,
            bearing: 30,
            essential: true,
            duration: 2000
        });
    },

    openRCFloodMap() {
        window.open('https://content.rcflood.org/floodplainmap/', '_blank');
    },

    async searchLocation(query) {
        if (!query || query.length < 3) {
            this.searchResults = [];
            return;
        }

        try {
            const request = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=geojson&polygon_geojson=1&addressdetails=1&limit=5`;
            const response = await fetch(request);
            const geojson = await response.json();
            
            this.searchResults = geojson.features.map(feature => {
                const center = [
                    feature.bbox[0] + (feature.bbox[2] - feature.bbox[0]) / 2,
                    feature.bbox[1] + (feature.bbox[3] - feature.bbox[1]) / 2
                ];
                return {
                    center,
                    place_name: feature.properties.display_name,
                    text: feature.properties.name || feature.properties.display_name.split(',')[0]
                };
            });
            
            this.showResults = true;
        } catch (e) {
            console.error('Search error:', e);
            this.searchResults = [];
        }
    },

    selectLocation(result) {
        if (!this.map || !result.center) return;
        
        this.map.flyTo({
            center: result.center,
            zoom: 15,
            pitch: 60,
            bearing: 0,
            essential: true,
            duration: 2000
        });
    },

    async toggleMapStyle() {
        if (!this.map) return;
        
        this.useHybridMap = !this.useHybridMap;
        
        const styleUrl = this.useHybridMap 
            ? 'https://raw.githubusercontent.com/go2garret/maps/main/src/assets/json/arcgis_hybrid.json'
            : 'https://tiles.openfreemap.org/styles/bright';
        
        // Save current view
        const center = this.map.getCenter();
        let zoom = this.map.getZoom();
        const pitch = this.map.getPitch();
        const bearing = this.map.getBearing();
        
        // Adjust maxZoom based on style
        if (this.useHybridMap) {
            // Satellite imagery typically maxes out at zoom 19-20
            this.map.setMaxZoom(19);
            // If current zoom is too high, reduce it
            if (zoom > 19) {
                zoom = 19;
            }
        } else {
            // Vector maps can go higher
            this.map.setMaxZoom(22);
        }
        
        // Switch style
        this.map.setStyle(styleUrl);
        
        // Wait for style to load, then restore layers
        this.map.once('styledata', () => {
            // Restore view
            this.map.jumpTo({
                center: [center.lng, center.lat],
                zoom: zoom,
                pitch: pitch,
                bearing: bearing
            });
            
            // Re-add custom layers after style loads
            setTimeout(() => {
                try {
                    if (!this.useHybridMap) {
                        // Only add 3D buildings for vector style
                        const layers = this.map.getStyle().layers;
                        let labelLayerId;
                        for (let i = 0; i < layers.length; i++) {
                            if (layers[i].type === 'symbol' && layers[i].layout['text-field']) {
                                labelLayerId = layers[i].id;
                                break;
                            }
                        }
                        
                        if (!this.map.getSource('openfreemap')) {
                            this.map.addSource('openfreemap', {
                                url: 'https://tiles.openfreemap.org/planet',
                                type: 'vector',
                            });
                        }
                        
                        if (!this.map.getLayer('buildings-3d')) {
                            this.map.addLayer({
                                'id': 'buildings-3d',
                                'source': 'openfreemap',
                                'source-layer': 'building',
                                'type': 'fill-extrusion',
                                'minzoom': 13,
                                'paint': {
                                    'fill-extrusion-color': '#ddd',
                                    'fill-extrusion-height': [
                                        'interpolate', ['linear'], ['zoom'],
                                        13, 0,
                                        14, ['case',
                                            ['has', 'render_height'], ['get', 'render_height'],
                                            ['has', 'height'], ['get', 'height'],
                                            5
                                        ]
                                    ],
                                    'fill-extrusion-base': [
                                        'case',
                                        ['has', 'render_min_height'], ['get', 'render_min_height'],
                                        ['has', 'min_height'], ['get', 'min_height'],
                                        0
                                    ],
                                    'fill-extrusion-opacity': 0.9,
                                    'fill-extrusion-vertical-gradient': true
                                }
                            }, labelLayerId);
                        }
                    }
                    
                    // Re-add flood zones
                    if (!this.map.getSource('riverside-flood-zones')) {
                        this.map.addSource('riverside-flood-zones', {
                            type: 'raster',
                            tiles: [
                                'https://content.rcflood.org/arcgis/rest/services/Floodplain/Floodplain_FEMA_Flood_Zones/MapServer/export?bbox={bbox-epsg-3857}&size=256,256&dpi=96&format=png24&transparent=true&bboxSR=3857&imageSR=3857&layerDefs=%7B%220%22%3A%22FLD_ZONE%20%3C%3E%20%27X%20Protected%20by%20Levee%27%22%7D&f=image'
                            ],
                            tileSize: 256
                        });
                        
                        this.map.addLayer({
                            id: 'riverside-flood-zones-layer',
                            type: 'raster',
                            source: 'riverside-flood-zones',
                            paint: {
                                'raster-opacity': 0.5
                            }
                        });
                    }
                    
                    if (!this.map.getSource('riverside-levee-protected')) {
                        this.map.addSource('riverside-levee-protected', {
                            type: 'raster',
                            tiles: [
                                'https://content.rcflood.org/arcgis/rest/services/Floodplain/Floodplain_FEMA_Flood_Zones/MapServer/export?bbox={bbox-epsg-3857}&size=256,256&dpi=96&format=png24&transparent=true&bboxSR=3857&imageSR=3857&layerDefs=%7B%220%22%3A%22FLD_ZONE%20%3D%20%27X%20Protected%20by%20Levee%27%22%7D&f=image'
                            ],
                            tileSize: 256
                        });
                        
                        this.map.addLayer({
                            id: 'riverside-levee-protected-layer',
                            type: 'raster',
                            source: 'riverside-levee-protected',
                            paint: {
                                'raster-opacity': 0.3
                            }
                        });
                    }
                    
                    // Re-add contours
                    if (!this.map.getSource('contours')) {
                        this.map.addSource('contours', {
                            type: 'vector',
                            url: 'https://api.maptiler.com/tiles/contours/tiles.json?key=get_your_own_OpIi9ZULNHzrESv6T2vL'
                        });
                        
                        this.map.addLayer({
                            'id': 'contour-lines',
                            'type': 'line',
                            'source': 'contours',
                            'source-layer': 'contour',
                            'layout': {
                                'line-join': 'round',
                                'line-cap': 'round'
                            },
                            'paint': {
                                'line-color': '#ff69b4',
                                'line-width': 1
                            }
                        });
                        
                        this.map.addLayer({
                            'id': 'contour-labels',
                            'type': 'symbol',
                            'source': 'contours',
                            'source-layer': 'contour',
                            'layout': {
                                'text-field': '{height}',
                                'symbol-placement': 'line',
                                'text-font': ['Noto Sans Regular'],
                            },
                            'paint': {
                                'text-color': '#ff69b4',
                            }
                        });
                    }
                    
                    // Apply current layer visibility states
                    this.toggleLayer('flood-zones');
                    this.toggleLayer('flood-zones'); // Toggle twice to set to current state
                    
                    this.toggleLayer('buildings-3d');
                    this.toggleLayer('buildings-3d');
                    
                    this.toggleLayer('contours');
                    this.toggleLayer('contours');
                    
                } catch (error) {
                    console.error('Error re-adding layers:', error);
                }
            }, 500);
        });
    },

    handleError(error) {
        this.loading = false;
        this.error = error.message || 'An unexpected error occurred';
    },

    setupKeyboardControls() {
        document.addEventListener('keydown', (e) => {
            if (document.activeElement.tagName === 'INPUT' || 
                document.activeElement.tagName === 'TEXTAREA') {
                return;
            }

            switch (e.key) {
                case 'f':
                case 'F':
                    e.preventDefault();
                    this.toggleLayer('flood-zones');
                    break;
                case 'b':
                case 'B':
                    e.preventDefault();
                    this.toggleLayer('buildings-3d');
                    break;
                case 'c':
                case 'C':
                    e.preventDefault();
                    this.toggleLayer('contours');
                    break;
                case 'm':
                case 'M':
                    e.preventDefault();
                    this.toggleMarker();
                    break;
                case 'l':
                case 'L':
                    e.preventDefault();
                    this.showLegend = !this.showLegend;
                    break;
                case 'Escape':
                    const popups = document.querySelectorAll('.maplibregl-popup');
                    popups.forEach(popup => {
                        const closeButton = popup.querySelector('.maplibregl-popup-close-button');
                        if (closeButton) closeButton.click();
                    });
                    break;
            }
        });
    },

    setupResizeHandler() {
        window.addEventListener('resize', () => {
            if (this.map) this.map.resize();
        });
    }
};

window.Alpine = Alpine;
Alpine.start();
