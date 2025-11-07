# Find My Device Application - Design Guidelines

## Design Approach: Material Design System
Selected for its strong mobile-first foundation, excellent geolocation UI patterns, and robust data visualization components - ideal for a cross-platform device tracking application.

## Core Design Principles
1. **Clarity over decoration** - Critical device information must be instantly scannable
2. **Trust through consistency** - Predictable patterns for security-sensitive operations
3. **Mobile-first responsive** - Seamless experience whether tracking from phone or desktop
4. **Real-time feedback** - Immediate visual confirmation of device status changes

## Typography Hierarchy
- **Display (Device Names)**: 24px/32px, Bold weight - Device identifiers and page titles
- **Headline (Status Messages)**: 18px/24px, Semibold - Section headers, alert titles
- **Body (Data Fields)**: 14px/20px, Regular - Location coordinates, timestamps, metadata
- **Caption (Labels)**: 12px/16px, Medium - Form labels, small status indicators
- **Code (Technical Data)**: 14px/20px, Monospace - IMEI numbers, coordinates, technical logs

Font Stack: System UI fonts (San Francisco, Segoe UI, Roboto) with monospace fallback for technical data

## Spacing System
Utilize Tailwind spacing units: **2, 4, 6, 8, 12, 16** for consistent rhythm
- Component padding: p-4 (16px) for cards, p-6 (24px) for major sections
- Vertical spacing between sections: space-y-6 or gap-6
- Form field spacing: space-y-4
- Icon-to-text gap: gap-2
- Grid gaps: gap-4 for dense layouts, gap-6 for breathing room

## Layout Architecture

### Authentication Pages (Login/Register)
- Centered card layout, max-w-md container
- Full viewport height with vertical centering
- Logo/branding at top (h-12 to h-16)
- Form fields stacked with space-y-4
- Primary CTA button full-width
- Social login options as secondary buttons with icons
- Footer links for "Forgot password" / "Create account"

### Dashboard (Main View)
Split-screen desktop layout (grid-cols-1 lg:grid-cols-3):
- **Left Sidebar (1/3 width on desktop)**: Device list with search/filter, status indicators, quick actions
- **Main Content (2/3 width)**: Interactive map full-height with device markers, geofence overlays, controls overlay
- Mobile: Stacked layout with tabs for switching between map and device list

### Device Registration Flow
- Multi-step wizard with progress indicator at top
- Step content centered, max-w-2xl
- Form inputs with helper text and validation states
- Navigation buttons at bottom (Back/Next/Submit)

### Map Interface
- Full container height minus header
- Map controls positioned absolutely in corners (zoom top-right, location bottom-right)
- Device info cards as floating overlays with backdrop blur
- Geofence creation mode with visual instructions overlay

## Component Library

### Navigation Bar
- Fixed top position, full-width
- Height: h-16
- Logo left-aligned, user menu right-aligned
- Notification bell icon with badge indicator
- Mobile: Hamburger menu for navigation drawer

### Device Cards
- Compact card design with rounded-lg borders
- Status indicator dot (left-aligned, w-3 h-3 rounded-full)
- Device name (truncate text if too long)
- Last seen timestamp in caption size
- Battery percentage with icon
- Quick actions menu (vertical ellipsis icon)
- Hover/active states for selection

### Location History Timeline
- Vertical timeline layout
- Timestamp labels left-aligned
- Location coordinates with copy-to-clipboard icon
- Map thumbnail or static map image (w-full h-24 rounded)
- Expandable for full details

### Geofence Manager
- List view with geofence name, type, status
- Create button prominent (top-right or floating action button)
- Edit/delete actions in dropdown menu
- Visual preview thumbnail showing geofence shape on mini-map

### Alert/Notification Cards
- Priority-based visual treatment (info, warning, critical)
- Icon left-aligned (w-5 h-5)
- Timestamp in caption
- Action buttons aligned right
- Dismissible with close icon

### Remote Action Panel
- Grid of action cards (grid-cols-2 md:grid-cols-4)
- Icon-first design (w-12 h-12 icon centered)
- Action label below icon
- Loading state with spinner overlay
- Success/error feedback with toast notifications

### Status Console (Terminal-style)
- Monospace font for all text
- Auto-scroll to latest entry
- Timestamp prefix for each log line
- Severity indicators (symbols or prefixes)
- Search/filter bar at top
- Max height with scrollable content

## Interactive Map Specifications
- Default zoom level: 15 (neighborhood view)
- Device marker: Custom pin with pulsing animation for active tracking
- User marker: Different style to distinguish from tracked devices
- Geofence polygons: Semi-transparent fill with border
- Path visualization: Dashed line connecting historical points
- Clustering for multiple devices in proximity
- Click interactions: Device info popup, geofence edit mode

## Form Design Patterns
- Floating labels or clear top-aligned labels
- Input height: h-12 for touch-friendly targets
- Border-based focus states (focus:ring-2)
- Inline validation with icon indicators
- Error messages below field in caption size
- Helper text in muted style
- Required field indicators (asterisk or "Required" label)

## Button Specifications
- Primary actions: h-12, px-6, rounded-lg, font-semibold
- Secondary actions: h-10, px-4, outlined style
- Icon buttons: w-10 h-10, rounded-full or rounded-lg
- Floating action button (mobile): w-14 h-14, rounded-full, fixed bottom-right with shadow-lg
- Loading state: Spinner icon replaces text/icon
- Disabled state: Reduced opacity, no pointer events

## Data Visualization
- Coordinate display: Monospace, large readable size (16px)
- Accuracy indicator: Visual progress ring or badge
- Battery level: Icon with percentage or horizontal bar
- Signal strength: Traditional bar indicator
- Device status timeline: Horizontal or vertical with connected dots

## Responsive Breakpoints
- Mobile: < 768px - Single column, bottom navigation, floating actions
- Tablet: 768px - 1024px - Two-column grid, condensed sidebar
- Desktop: > 1024px - Full three-column layout, expanded controls

## Animations
Use sparingly for functional feedback only:
- Device marker pulse (2s infinite loop) for active tracking
- Page transitions: Slide or fade (200-300ms)
- Loading spinners: Rotate animation
- Success confirmations: Checkmark scale-in
- Toast notifications: Slide-in from top

## Accessibility Requirements
- ARIA labels for all icon-only buttons
- Keyboard navigation for map controls and device selection
- Focus indicators meeting WCAG 2.1 standards
- Screen reader announcements for status changes
- High contrast mode support for critical information
- Touch targets minimum 44x44px

## Images
**Hero Section (Landing/Marketing Page - if needed)**
- Full-width hero image showing smartphone with location pin on map
- Image: Modern smartphone mockup displaying the app interface with map and location markers
- Overlay: Centered text with primary CTA, backdrop blur on button background

**Dashboard**
- No large hero images; functional map interface takes priority
- Device thumbnails: Generic device icons (smartphone, tablet, laptop) based on device type
- Empty state illustrations: Simple line art showing "No devices registered yet"

**Feature Showcases (Marketing)**
- Screenshot-style images: App interface showing real-time tracking, geofencing, location history
- Placement: Alternating left-right in feature sections (grid-cols-1 md:grid-cols-2)