# Cravio responsive UI audit

Scope: responsive presentation only. No business logic, payment, data, API, or brand changes.

## Findings from source inspection

### Customer navigation and shell
- The mobile customer bar had five destinations including Cart and Profile, duplicating the top actions and creating a crowded navigation model.
- The previous mobile bar was edge-to-edge and visually read as a standard tab strip rather than the requested floating navigation.
- Fixed navigation needs explicit safe-area/content clearance to avoid covering page content.
- Customer header keeps cart/profile as top actions; notification and overflow panels remain top-level actions and need viewport checks on physical devices.

### Vendor dashboard
- The mobile vendor navigation rendered all nine destinations in a horizontally scrollable row; this made primary destinations uneven and required horizontal scrolling.
- The mobile nav previously used a broad lg:hidden breakpoint but did not distribute a fixed number of primary tabs consistently.
- Dashboard content needs bottom clearance for the fixed navigation and safe-area inset.
- Secondary destinations need a compact More sheet rather than being forced into the tab row.

### Shared layout / responsive risks observed
- Existing global CSS contains broad overflow clipping/hiding rules. These can conceal overflow symptoms without identifying the originating component.
- Several page styles rely on fixed pixel heights and widths in the landing/marketplace CSS.
- Existing mobile rules switch grids at inconsistent breakpoints (including one-column vendor cards below 380px and multi-column grids at other phone widths).
- Existing vendor order lanes intentionally scroll horizontally; this should remain scoped to the kanban rather than affect the overall page.
- Existing forms, tables, modals, admin pages, onboarding and legal pages require viewport-by-viewport visual verification; source inspection alone cannot confirm keyboard, clipping, or touch-target behaviour.

## Changes in this patch
- Customer phone navigation now floats above the safe area and contains Home, Explore and Favorites only.
- Cart and Profile remain in the top header.
- Vendor phone navigation is fixed to the bottom with four primary destinations and a More sheet for secondary destinations.
- Vendor page content receives safe bottom clearance for the fixed navigation.
- Desktop navigation/sidebar behaviour and existing routes are retained.

## Manual verification still required
Run at 320, 360, 390, 430, 768, 1024, 1280 and 1440 CSS px. Also test phone landscape and on-screen keyboard. Check customer home/explore/favorites/cart/profile/settings/orders/notifications; vendor orders/menu/analytics/categories/featured/profile/settings/support/onboarding; admin dashboard and data tables; login/signup/verification; terms/privacy/help. Confirm no horizontal page overflow, clipped headings, covered controls, modal overflow, or keyboard-obscured inputs. Responsive screenshot/browser automation and physical-device testing are not available in this patch, so these checks are not represented as passed.
