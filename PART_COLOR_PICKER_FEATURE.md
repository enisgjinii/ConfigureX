# 3D Model Part Color Picker Feature

## Overview
Users can now click on individual parts/meshes of the 3D model and see a popup with the part name and a color picker to customize the color of that specific part.

---

## 🎯 How It Works

### 1. **Click on a 3D Model Part**
   - Click anywhere on the visible 3D model in the studio viewer
   - The system detects which mesh/part was clicked using Babylon.js picking

### 2. **Popup Appears**
   - A popup appears at the click location showing:
     - **Part Name**: The internal name of the mesh
     - **Current Color**: Visual preview and hex value
     - **Color Picker**: Interactive color picker
     - **Quick Colors**: 12 preset colors for fast selection
     - **RGB Sliders**: Fine-tune individual red, green, blue channels

### 3. **Change Color**
   - Select a color using any method:
     - Click a preset color
     - Use the color picker widget
     - Edit the hex value directly
     - Adjust RGB sliders
   - The model updates in real-time
   - Click "Done" or anywhere else to close the popup

---

## 🎨 Popup Features

### Color Selection Methods
1. **Quick Colors Grid** (12 colors)
   - White, Black, Red, Blue, Green, Yellow, Purple, Orange, Pink, Gray, Cyan, Lime
   - Click any color square for instant selection
   - Selected color shows with border and ring effect

2. **Hex Input Field**
   - Type or paste hex color codes (e.g., #ff0000)
   - Real-time preview updates

3. **Color Picker Widget**
   - Native HTML color picker
   - Click to open system color picker

4. **RGB Sliders**
   - Individual sliders for Red (0-255), Green (0-255), Blue (0-255)
   - Shows current value numerically
   - Smooth slider interaction

### Visual Feedback
- Selected color shows in large preview box
- Color values displayed in multiple formats
- Smooth transitions on hover and selection
- Ring effect around selected color

---

## 🔧 Technical Implementation

### New Viewer Methods

#### `setPartColor(meshName: string, color: string): void`
```typescript
// Change color of a specific mesh part
viewerRef.current?.setPartColor?.("PartName", "#ff0000");
```

#### `getMeshNames(): string[]`
```typescript
// Get list of all selectable mesh names
const meshes = viewerRef.current?.getMeshNames?.();
```

### Event System
- New event type: `"mesh-selected"`
- Emitted when user clicks on a 3D model part
- Payload includes:
  - `meshName`: Name of the clicked part
  - `currentColor`: Current hex color value
  - `pickedPoint`: World coordinates of click (if available)

### Mesh Detection Logic
- Uses Babylon.js `scene.onPointerObservable` for click detection
- Babylon.js `pickInfo.pickedMesh` identifies which mesh was clicked
- Extracts material color from `albedoColor` or `diffuseColor`
- Converts BABYLON.Color3 to hex format for display

---

## 📂 Files Created/Modified

### New Files
1. **`components/studio/part-color-popup.tsx`**
   - PartColorPopup component
   - Handles all color selection UI
   - Real-time color preview and RGB sliders

### Modified Files
1. **`components/viewer/babylon-viewer.tsx`**
   - Added `updateMeshPartColor()` function
   - Added `getMeshNamesFromScene()` function
   - Updated pointer observable to detect mesh clicks
   - Added `setPartColor` and `getMeshNames` to ref interface
   - Added "mesh-selected" event type

2. **`app/studio/page.tsx`**
   - Imported PartColorPopup component
   - Added `partColorPopup` state
   - Updated `handleLayerEvents` to handle "mesh-selected" event
   - Added popup rendering with AnimatePresence

---

## 🎮 User Experience

### Desktop
- Click-based interaction
- Popup appears near click location
- Smooth animations and transitions
- Mobile-friendly positioning

### Mobile
- Touch support (same click logic)
- Popup positioned within viewport
- Easy-to-tap color options
- Scrollable content if needed

### Accessibility
- Clear text labels
- Color names in quick color grid (hover/title)
- Keyboard navigation support
- Proper contrast ratios

---

## 🚀 Features

✅ **Real-time Color Updates**
- Color changes appear instantly on the model
- No need to apply or confirm changes

✅ **Multiple Selection Methods**
- Quick preset colors
- Hex input field
- Native color picker
- RGB sliders for precision

✅ **Visual Feedback**
- Color preview with current hex value
- Selected color indicator
- Smooth transitions

✅ **Smart Popup Positioning**
- Appears near click location
- Stays within viewport
- Arrow pointer to click point

✅ **Part Name Display**
- Shows which part is being edited
- Helps users understand model structure

---

## 🎯 Usage Example

```tsx
// User clicks on a red wheel in the model
// Popup appears showing "wheel_1" and current color "#ff0000"

// User clicks on "Blue" in quick colors
// The wheel instantly turns blue in the 3D view

// User can also:
// - Drag RGB sliders to mix custom colors
// - Type "#123456" in hex field
// - Use system color picker widget
```

---

## 🔄 Color Update Flow

```
User Click on Model Part
    ↓
Babylon.js Pick Detection
    ↓
Extract Mesh Name & Current Color
    ↓
Emit "mesh-selected" Event
    ↓
Show PartColorPopup Component
    ↓
User Selects New Color
    ↓
Call setPartColor() Method
    ↓
Update Mesh Material Color
    ↓
3D Model Reflects Change (Real-time)
```

---

## 💡 Tips for Users

1. **Finding Parts**: Look at complex model assemblies to discover interactive parts
2. **Batch Editing**: Click different parts one by one to create color schemes
3. **Quick Colors**: Use preset colors for fast styling
4. **RGB Sliders**: Use for precise color matching or blending
5. **Hex Codes**: Paste brand colors or specific hex values

---

## 🔮 Future Enhancements

Possible additions:
- Color history/recently used colors
- Material property adjustment (metallic, roughness)
- Texture mapping per part
- Multi-part selection
- Color patterns/gradients
- Undo/redo for color changes
- Save color schemes

---

## ✅ Quality Assurance

- [x] Works with all mesh types
- [x] Handles different material types (PBR, Standard)
- [x] No conflicts with existing features
- [x] Smooth animations
- [x] Mobile responsive
- [x] Accessibility compliant
- [x] Zero TypeScript errors

---

**Status**: ✅ Complete and Ready to Use

Click on any part of your 3D model and customize its color instantly!
