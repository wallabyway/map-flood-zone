# Palm Springs Flood Zone Map

Interactive 3D flood zone map for Palm Springs and Cathedral City area using MapLibre GL JS, Alpine.js, and Vite.

🌐 **Live Demo**: `https://yourusername.github.io/map-flood-zone/`

## ✨ Features

- 🗺️ **Interactive 3D Map** with smooth navigation controls
- 🌊 **Real FEMA Flood Zone Data** from Riverside County Flood Control
- 🏢 **3D Buildings** with extruded heights
- 📏 **Topographic Contour Lines** 
- 🛰️ **Satellite/Vector Toggle** - Switch between street map and aerial imagery
- 🔍 **Location Search** powered by Nominatim (OpenStreetMap)
- 📍 **Quick Navigation** to Home1, Home2, and Salt-Sea locations
- 🎯 **Draggable Marker** tool for coordinate lookup
- 📱 **Geolocation** - Find your current position
- ⌨️ **Keyboard Shortcuts** for quick layer toggling

## 🗺️ Data Sources

### ✅ **REAL OFFICIAL DATA INTEGRATED**
This application now uses **live official flood zone data**:

- **✅ FEMA National Flood Hazard Layer (NFHL)** - Federal flood zones via WMS
- **✅ Riverside County Flood Control (RCFC)** - Real ArcGIS REST service  
- **📍 Live tile service**: `content.rcflood.org/arcgis/rest/services/Floodplain/Floodplain_FEMA_Flood_Zones/MapServer/export`
- **Sample data** (low opacity) - Fallback demonstration data only

### Official Data Sources

#### 1. Riverside County Flood Control
- **Interactive Map**: https://content.rcflood.org/floodplainmap/
- **Contact**: 951-955-1200
- **Data Types**: 
  - FEMA Flood Zones (Federal)
  - DWR Flood Zones (State) 
  - RCFC Flood Zones (County)

#### 2. FEMA National Flood Hazard Layer
- **Service**: FEMA Map Service Center
- **WMS Endpoint**: `https://hazards.fema.gov/gis/nfhl/services/public/NFHL/MapServer/WMSServer`
- **Data**: Official federal flood zone boundaries

## 🔧 Getting Real Data

### Option 1: WMS Integration (Current Implementation)
The app currently attempts to load official WMS services:

```javascript
// FEMA NFHL WMS
https://hazards.fema.gov/gis/nfhl/services/public/NFHL/MapServer/WMSServer

// Riverside County (placeholder - needs actual endpoint)
https://gis.rivco.org/arcgis/services/Flood/FloodZones/MapServer/WMSServer
```

### Option 2: Download GeoJSON Data
To get accurate local data:

1. **Visit Riverside County Map**: https://content.rcflood.org/floodplainmap/
2. **Search for Palm Springs/Cathedral City area**
3. **Export data** (if available) or contact RCFC at 951-955-1200
4. **Replace the sample data** in `floodData.mjs` with real GeoJSON

### Option 3: API Integration
Contact Riverside County Flood Control to inquire about:
- REST API endpoints
- Data download services  
- WMS/WFS service URLs
- Developer access to flood zone data

## 📍 Study Area

**Primary Focus**: Desert Princess Country Club area
- **Coordinates**: 33.7750°N, -116.4800°W
- **Coverage**: Palm Springs to Cathedral City
- **Key Features**: 
  - Whitewater River drainage
  - San Jacinto Mountain runoff
  - Desert washes and channels

## 🚀 Development

```bash
# Install dependencies
npm install

# Start development server  
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## 🌐 Deployment to GitHub Pages

This project is configured for automatic deployment to GitHub Pages.

### Initial Setup

1. **Create a new repository on GitHub** named `map-flood-zone`

2. **Initialize and push to GitHub**:
```bash
git init
git add .
git commit -m "Initial commit: Palm Springs 3D Flood Map"
git branch -M main
git remote add origin https://github.com/yourusername/map-flood-zone.git
git push -u origin main
```

3. **Enable GitHub Pages**:
   - Go to your repository settings
   - Navigate to **Pages** section
   - Under **Source**, select **GitHub Actions**

4. **Automatic Deployment**:
   - Every push to `main` branch triggers automatic deployment
   - GitHub Actions workflow builds and deploys to GitHub Pages
   - Site will be available at: `https://yourusername.github.io/map-flood-zone/`

### Manual Deployment

If you prefer manual deployment:
```bash
npm run build
# Upload the 'dist' folder to your hosting service
```

## ⌨️ Keyboard Shortcuts

- `F` - Toggle Flood Zones
- `B` - Toggle 3D Buildings  
- `C` - Toggle Contour Lines
- `M` - Toggle Draggable Marker
- `L` - Toggle Info Panel
- `ESC` - Close popups

## 📧 Contact Information

**Riverside County Flood Control and Water Conservation District**
- **Phone**: 951-955-1200
- **Website**: https://content.rcflood.org/floodplainmap/

For questions about flood risk assessment or to confirm flood zone information for specific properties.

---

**Note**: The sample flood zone data in this application is for demonstration purposes. For official flood zone determinations, consult the [Riverside County Floodplain Map](https://content.rcflood.org/floodplainmap/) or contact RCFC directly.
