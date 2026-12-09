# TravelAI Earth Globe

The world map uses a realistic Three.js 3D Earth planet with a black space background, stars, optional cloud texture, rotation, mouse drag and zoom.

## Run
1. Extract the ZIP.
2. Open the `travelai_work` folder in Cursor or VS Code.
3. Run `npm install`.
4. Run `npm start`.
5. Open `http://localhost:3000`.

## Notes
- The Earth surface and cloud textures are loaded from the public Three.js example texture host. Internet access is required.
- Country selection is populated from the public `world-atlas` dataset. If that dataset is unavailable, a built-in country list is used.
- Place search uses the Photon geocoding service and requires internet access.
- The globe is a visual 3D planet, not a live Google Earth satellite viewer.
- Existing TravelAI destination cards, planner, authentication, admin panel and API files are retained.
