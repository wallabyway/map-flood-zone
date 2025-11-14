/**
 * Map Utilities Module for MapLibre GL JS
 * Handles map initialization, layer management, and interactions
 */

// Map center point for Palm Springs/Cathedral City area
const DESERT_PRINCESS_CENTER = [-116.495866, 33.821253];

/**
 * Create and configure the MapLibre GL map instance
 */
export const createMap = (containerId) => {
    return new maplibregl.Map({
        container: containerId,
        style: 'https://tiles.openfreemap.org/styles/bright',
        center: DESERT_PRINCESS_CENTER,
        zoom: 13.02,
        pitch: 53.5,
        bearing: 0,
        antialias: true,
        maxZoom: 22,
        maxPitch: 85
    });
};

/**
 * Add 3D buildings layer using OpenFreeMap vector tiles
 */
export const add3DBuildingsLayer = (map) => {
    const layers = map.getStyle().layers;
    let labelLayerId;
    
    for (let i = 0; i < layers.length; i++) {
        if (layers[i].type === 'symbol' && layers[i].layout['text-field']) {
            labelLayerId = layers[i].id;
            break;
        }
    }

    map.addSource('openfreemap', {
        url: 'https://tiles.openfreemap.org/planet',
        type: 'vector',
    });

    map.addLayer({
        'id': 'buildings-3d',
        'source': 'openfreemap',
        'source-layer': 'building',
        'type': 'fill-extrusion',
        'minzoom': 13,
        'paint': {
            'fill-extrusion-color': '#ddd',
            'fill-extrusion-height': [
                'interpolate',
                ['linear'],
                ['zoom'],
                13, 0,
                14, [
                    'case',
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
};

/**
 * Add contour lines vector tile source
 */
export const addContourLayers = (map) => {
    map.addSource('contours', {
        type: 'vector',
        url: 'https://api.maptiler.com/tiles/contours/tiles.json?key=get_your_own_OpIi9ZULNHzrESv6T2vL'
    });
    
    map.addLayer({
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

    map.addLayer({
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
};

/**
 * Add flood zone layers from Riverside County Flood Control
 */
export const addFloodZoneLayers = (map) => {
    // RCFC Flood Zones (excluding levee-protected areas)
    map.addSource('riverside-flood-zones', {
        type: 'raster',
        tiles: [
            'https://content.rcflood.org/arcgis/rest/services/Floodplain/Floodplain_FEMA_Flood_Zones/MapServer/export?bbox={bbox-epsg-3857}&size=256,256&dpi=96&format=png24&transparent=true&bboxSR=3857&imageSR=3857&layerDefs=%7B%220%22%3A%22FLD_ZONE%20%3C%3E%20%27X%20Protected%20by%20Levee%27%22%7D&f=image'
        ],
        tileSize: 256
    });

    map.addLayer({
        id: 'riverside-flood-zones-layer',
        type: 'raster',
        source: 'riverside-flood-zones',
        paint: {
            'raster-opacity': 0.5
        }
    });

    // RCFC Levee-protected areas (lower opacity)
    map.addSource('riverside-levee-protected', {
        type: 'raster', 
        tiles: [
            'https://content.rcflood.org/arcgis/rest/services/Floodplain/Floodplain_FEMA_Flood_Zones/MapServer/export?bbox={bbox-epsg-3857}&size=256,256&dpi=96&format=png24&transparent=true&bboxSR=3857&imageSR=3857&layerDefs=%7B%220%22%3A%22FLD_ZONE%20%3D%20%27X%20Protected%20by%20Levee%27%22%7D&f=image'
        ],
        tileSize: 256
    });

    map.addLayer({
        id: 'riverside-levee-protected-layer',
        type: 'raster',
        source: 'riverside-levee-protected',
        paint: {
            'raster-opacity': 0.3
        }
    });
};

/**
 * Toggle layer visibility
 */
export const toggleLayerVisibility = (map, layerType, visible) => {
    const visibility = visible ? 'visible' : 'none';
    
    if (layerType === 'flood-zones') {
        const layers = ['riverside-flood-zones-layer', 'riverside-levee-protected-layer'];
        layers.forEach(layerId => {
            if (map.getLayer(layerId)) {
                map.setLayoutProperty(layerId, 'visibility', visibility);
            }
        });
    }
    
    if (layerType === 'buildings-3d') {
        if (map.getLayer('buildings-3d')) {
            map.setLayoutProperty('buildings-3d', 'visibility', visibility);
        }
    }
    
    if (layerType === 'contours') {
        const layers = ['contour-lines', 'contour-labels'];
        layers.forEach(layerId => {
            if (map.getLayer(layerId)) {
                map.setLayoutProperty(layerId, 'visibility', visibility);
            }
        });
    }
};

/**
 * Add map controls
 */
export const addMapControls = (map) => {
    map.addControl(new maplibregl.NavigationControl({
        visualizePitch: true,
        showZoom: true,
        showCompass: true
    }), 'bottom-right');
    
    map.addControl(new maplibregl.ScaleControl({
        maxWidth: 100,
        unit: 'imperial'
    }), 'bottom-left');
    
    map.addControl(new maplibregl.GeolocateControl({
        positionOptions: {
            enableHighAccuracy: true
        },
        trackUserLocation: true
    }), 'bottom-right');
};

/**
 * Initialize all map functionality
 */
export const initializeMap = async (containerId, callbacks = {}) => {
    const map = createMap(containerId);
    
    return new Promise((resolve) => {
        map.on('load', () => {
            try {
                add3DBuildingsLayer(map);
                addFloodZoneLayers(map);
                addContourLayers(map);
                addMapControls(map);
                
                if (callbacks.onLoad) callbacks.onLoad();
                resolve(map);
            } catch (error) {
                console.error('Error initializing map:', error);
                if (callbacks.onError) callbacks.onError(error);
            }
        });
    });
};
