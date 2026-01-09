# External Service Monitor - Test Cases

## Test Plan Overview
This document outlines comprehensive test cases for validating the External Service Monitor Dynatrace App functionality.

---

## 1. Core Functionality Tests

### TC-001: External Service Detection - Outbound
**Objective**: Verify the app correctly identifies outbound external calls

**Pre-conditions**:
- App deployed to https://demo.apps.dynatrace.com
- Distributed traces available with external HTTP calls

**Test Steps**:
1. Navigate to External Service Monitor app
2. Go to "Outbound Calls" page
3. Set time range to "Last 24 hours"
4. Observe the list of external services

**Expected Results**:
- External services (e.g., api.openai.com, api.stripe.com) are displayed
- Internal services are NOT shown as external
- Each row shows: Service Name, External URL/Domain, Request Count, Avg Latency, Error Rate
- Metrics are non-zero for actual external calls

**Pass Criteria**: ✅ All external HTTP calls are detected and displayed

---

### TC-002: External Service Detection - Inbound
**Objective**: Verify the app correctly identifies inbound external calls

**Pre-conditions**:
- Distributed traces available with external client IPs

**Test Steps**:
1. Navigate to "Inbound Calls" page
2. Set time range to "Last 24 hours"
3. Review the list of inbound external sources

**Expected Results**:
- External client IPs are displayed (public IPs only)
- Internal IPs (10.x, 172.x, 192.168.x) are excluded
- Shows: Source IP/Client, Target Service, Request Count, Avg Latency, Error Rate

**Pass Criteria**: ✅ Only external inbound traffic is shown

---

### TC-003: Middleware Flow Detection
**Objective**: Verify middleware components are identified in service flows

**Pre-conditions**:
- Services with names containing "datapower", "gateway", or "esb" exist
- OR middleware configured in settings

**Test Steps**:
1. Navigate to "Middleware Flows" page
2. Set time range to "Last 24 hours"
3. Review middleware components listed

**Expected Results**:
- Middleware services are displayed (e.g., "IBM DataPower", "API Gateway")
- Shows upstream and downstream services
- Displays call volume through middleware
- Shows latency added by middleware

**Pass Criteria**: ✅ Middleware components are correctly identified

---

## 2. Visualization Tests

### TC-004: Topology View - Basic Display
**Objective**: Verify topology graph renders correctly

**Test Steps**:
1. Navigate to "Topology View" page
2. Wait for topology to load
3. Observe the graph

**Expected Results**:
- Graph displays within 5 seconds
- Nodes represent: Internal Services, Middleware, External Services
- Edges show call direction (arrows)
- Color coding: Internal (blue), Middleware (orange), External (red)
- Node size correlates with call volume

**Pass Criteria**: ✅ Topology renders with all components visible

---

### TC-005: Topology View - Interactions
**Objective**: Verify topology graph is interactive

**Test Steps**:
1. Navigate to "Topology View"
2. Hover over a node
3. Click on a node
4. Zoom in/out
5. Pan the graph

**Expected Results**:
- Hover shows tooltip with service name and key metrics
- Click highlights connected nodes
- Zoom works smoothly
- Pan allows navigation
- Legend explains node colors

**Pass Criteria**: ✅ All interactions work smoothly

---

## 3. Filtering Tests

### TC-006: Time Range Filtering
**Objective**: Verify time range selector works correctly

**Test Steps**:
1. Navigate to any page with time selector
2. Select "Last 15 minutes"
3. Verify data updates
4. Change to "Last 7 days"
5. Verify data updates

**Expected Results**:
- Data refreshes immediately after selection
- Metrics reflect the selected time range
- "Loading" indicator shown during refresh
- Error message if no data in time range

**Pass Criteria**: ✅ Time range filtering works for all predefined ranges

---

### TC-007: Direction Filtering
**Objective**: Verify direction filter (Inbound/Outbound/Both)

**Test Steps**:
1. Navigate to Dashboard
2. Set direction filter to "Outbound Only"
3. Verify only outbound calls shown
4. Set to "Inbound Only"
5. Verify only inbound calls shown
6. Set to "Both"
7. Verify all calls shown

**Expected Results**:
- Filter applies immediately
- Correct data subset displayed
- Counts update in summary cards
- Topology view updates accordingly

**Pass Criteria**: ✅ Direction filter works correctly

---

### TC-008: Service Name Filtering
**Objective**: Verify filtering by service name

**Test Steps**:
1. Navigate to Dashboard
2. Open service filter dropdown
3. Select specific service (e.g., "easyTravel")
4. Verify results filtered

**Expected Results**:
- Only selected service's external calls shown
- Multi-select allows multiple services
- Clear filter button resets selection

**Pass Criteria**: ✅ Service filtering works

---

### TC-009: External Domain Filtering
**Objective**: Verify filtering by external domain

**Test Steps**:
1. Navigate to "Outbound Calls"
2. Enter domain filter: "api.openai.com"
3. Verify results

**Expected Results**:
- Only calls to specified domain shown
- Wildcard patterns work (e.g., "*.stripe.com")
- Case-insensitive matching

**Pass Criteria**: ✅ Domain filtering works

---

### TC-010: Middleware Filtering
**Objective**: Verify filtering by middleware component

**Test Steps**:
1. Navigate to Dashboard
2. Select specific middleware from filter
3. Verify only flows through that middleware shown

**Expected Results**:
- Filtered view shows only relevant flows
- Middleware selector shows all available middleware

**Pass Criteria**: ✅ Middleware filtering works

---

## 4. Settings & Configuration Tests

### TC-011: Settings Page - Access
**Objective**: Verify settings page is accessible

**Test Steps**:
1. Navigate to "Settings" from app menu
2. Verify page loads

**Expected Results**:
- Settings page renders
- Form fields are visible
- Current configuration displayed (if any)

**Pass Criteria**: ✅ Settings page accessible

---

### TC-012: Define Internal IP Ranges
**Objective**: Verify internal IP range configuration

**Test Steps**:
1. Navigate to Settings
2. Enter internal IP ranges: "10.0.0.0/8, 172.16.0.0/12"
3. Save configuration
4. Navigate back to Inbound Calls
5. Verify internal IPs are excluded

**Expected Results**:
- IP ranges saved successfully
- Validation prevents invalid formats
- Inbound calls exclude configured internal IPs

**Pass Criteria**: ✅ Internal IP configuration works

---

### TC-013: Define Internal Domain Patterns
**Objective**: Verify internal domain pattern configuration

**Test Steps**:
1. Navigate to Settings
2. Enter internal domains: "*.internal.company.com, *.local"
3. Save configuration
4. Navigate to Outbound Calls
5. Verify internal domains excluded

**Expected Results**:
- Domain patterns saved
- Wildcards work correctly
- Outbound calls exclude internal domains

**Pass Criteria**: ✅ Domain pattern configuration works

---

### TC-014: Register Middleware Components
**Objective**: Verify middleware registration

**Test Steps**:
1. Navigate to Settings
2. Add middleware entry:
   - Name: "IBM DataPower"
   - Service Name Pattern: "*datapower*"
   - Type: "API Gateway"
3. Save configuration
4. Navigate to Middleware Flows
5. Verify middleware appears

**Expected Results**:
- Middleware saved successfully
- Appears in middleware list
- Applied to flow detection

**Pass Criteria**: ✅ Middleware registration works

---

### TC-015: Settings Validation
**Objective**: Verify input validation in settings

**Test Steps**:
1. Navigate to Settings
2. Enter invalid IP range: "999.999.999.999"
3. Attempt to save
4. Enter valid IP range
5. Save

**Expected Results**:
- Invalid input shows error message
- Save button disabled for invalid input
- Valid input saves successfully

**Pass Criteria**: ✅ Validation works correctly

---

## 5. Performance Tests

### TC-016: Load Time - Dashboard
**Objective**: Verify dashboard loads within acceptable time

**Test Steps**:
1. Clear browser cache
2. Navigate to app dashboard
3. Measure load time

**Expected Results**:
- Initial load < 3 seconds
- Data displayed < 5 seconds total

**Pass Criteria**: ✅ Dashboard loads within 5 seconds

---

### TC-017: Load Time - Topology (Large Dataset)
**Objective**: Verify topology handles large number of services

**Test Steps**:
1. Set time range to "Last 7 days"
2. Navigate to Topology View
3. Measure render time

**Expected Results**:
- Topology renders < 10 seconds for 100+ nodes
- Graph remains responsive
- No browser freeze/crash

**Pass Criteria**: ✅ Topology handles 100+ nodes smoothly

---

### TC-018: Filter Performance
**Objective**: Verify filtering is performant

**Test Steps**:
1. Load dashboard with 24h time range
2. Apply direction filter
3. Measure response time
4. Apply additional filters
5. Measure cumulative response time

**Expected Results**:
- Filter applies < 1 second
- Multiple filters combined < 2 seconds
- No UI lag or freeze

**Pass Criteria**: ✅ Filtering is instant (<1s)

---

## 6. Integration Tests

### TC-019: Deep Link to Distributed Traces
**Objective**: Verify clicking on external call opens trace

**Test Steps**:
1. Navigate to Outbound Calls table
2. Click on a specific external call row
3. Verify trace opens

**Expected Results**:
- New window/tab opens
- Distributed trace view loads
- Correct trace ID shown
- Trace contains the external span

**Pass Criteria**: ✅ Deep link to trace works

---

### TC-020: Deep Link to Service Entity
**Objective**: Verify clicking service name opens service details

**Test Steps**:
1. Navigate to any page showing service names
2. Click on a service name
3. Verify service page opens

**Expected Results**:
- Service details page opens
- Correct service entity shown
- Service metrics visible

**Pass Criteria**: ✅ Deep link to service entity works

---

### TC-021: DQL Query Execution
**Objective**: Verify DQL queries execute successfully

**Test Steps**:
1. Open browser console
2. Navigate to Dashboard
3. Check console for query logs
4. Verify no query errors

**Expected Results**:
- DQL queries execute without errors
- Results returned < 10 seconds
- No timeout errors
- No syntax errors

**Pass Criteria**: ✅ All DQL queries execute successfully

---

## 7. Error Handling Tests

### TC-022: No Data Available
**Objective**: Verify graceful handling when no data exists

**Test Steps**:
1. Set time range to distant past (e.g., 30 days ago for 1 hour)
2. Observe all pages

**Expected Results**:
- "No data available" message displayed
- No errors or crashes
- Helpful message suggesting actions (e.g., "Expand time range")

**Pass Criteria**: ✅ No data state handled gracefully

---

### TC-023: Network Error Handling
**Objective**: Verify error handling for network failures

**Test Steps**:
1. Open browser DevTools → Network tab
2. Throttle network to "Offline"
3. Try to refresh data
4. Restore network
5. Retry

**Expected Results**:
- Error message displayed: "Failed to load data"
- Retry button appears
- After network restore, retry works
- No app crash

**Pass Criteria**: ✅ Network errors handled with retry option

---

### TC-024: Invalid Configuration
**Objective**: Verify handling of invalid settings

**Test Steps**:
1. Manually edit settings (if stored locally/API)
2. Enter malformed JSON or invalid values
3. Navigate to app
4. Observe behavior

**Expected Results**:
- App loads with default configuration
- Warning message about invalid settings
- Option to reset to defaults

**Pass Criteria**: ✅ Invalid config handled gracefully

---

## 8. UI/UX Tests

### TC-025: Responsive Layout
**Objective**: Verify app works on different screen sizes

**Test Steps**:
1. Resize browser to 1920x1080 (desktop)
2. Verify layout
3. Resize to 1366x768 (laptop)
4. Verify layout
5. Resize to 768x1024 (tablet)

**Expected Results**:
- All components visible at each size
- No horizontal scrolling required
- Text remains readable
- Buttons accessible

**Pass Criteria**: ✅ App works on all screen sizes

---

### TC-026: Dark Mode Support
**Objective**: Verify app supports Dynatrace dark theme

**Test Steps**:
1. Enable Dynatrace dark mode
2. Navigate through all pages
3. Verify visual appearance

**Expected Results**:
- All text readable in dark mode
- Charts/graphs use dark-compatible colors
- No white backgrounds bleeding through

**Pass Criteria**: ✅ Dark mode fully supported

---

### TC-027: Loading States
**Objective**: Verify loading indicators work

**Test Steps**:
1. Navigate to each page
2. Observe loading states
3. Throttle network to "Slow 3G"
4. Verify extended loading

**Expected Results**:
- Loading spinner/skeleton shown while fetching
- Smooth transition to loaded state
- No layout shift during load

**Pass Criteria**: ✅ Loading states clear and smooth

---

## 9. Accessibility Tests

### TC-028: Keyboard Navigation
**Objective**: Verify app is keyboard accessible

**Test Steps**:
1. Use Tab key to navigate
2. Use Enter/Space to activate buttons
3. Use Arrow keys in dropdowns
4. Navigate entire app without mouse

**Expected Results**:
- All interactive elements accessible via keyboard
- Focus indicator visible
- Logical tab order
- Dropdowns and modals keyboard-navigable

**Pass Criteria**: ✅ Full keyboard navigation supported

---

### TC-029: Screen Reader Support
**Objective**: Verify app works with screen readers

**Test Steps**:
1. Enable screen reader (NVDA/JAWS)
2. Navigate through app
3. Listen to announcements

**Expected Results**:
- All text read correctly
- Images have alt text
- Buttons have descriptive labels
- Form fields have labels

**Pass Criteria**: ✅ Screen reader can navigate app

---

## 10. Acceptance Tests

### TC-030: End-to-End Scenario - Investigate External Dependency
**Objective**: Complete user workflow for investigating external service issue

**Test Steps**:
1. Open External Service Monitor
2. Observe high error rate for "api.stripe.com" on Dashboard
3. Click on that external service
4. View detailed metrics in Outbound Calls page
5. Filter to show only errors
6. Click on error entry to view trace
7. Analyze trace for root cause

**Expected Results**:
- Complete workflow works smoothly
- User can identify problem quickly
- Deep links work correctly
- Trace provides actionable information

**Pass Criteria**: ✅ End-to-end workflow successful

---

## Test Summary Template

| Test ID | Test Name | Status | Notes | Tester | Date |
|---------|-----------|--------|-------|--------|------|
| TC-001 | External Service Detection - Outbound | ⏳ Pending | | | |
| TC-002 | External Service Detection - Inbound | ⏳ Pending | | | |
| TC-003 | Middleware Flow Detection | ⏳ Pending | | | |
| ... | ... | ... | ... | ... | ... |

**Status Legend**:
- ⏳ Pending
- 🔄 In Progress
- ✅ Passed
- ❌ Failed
- ⚠️ Blocked

---

## Manual Testing Guide

### Prerequisites
1. Access to https://demo.apps.dynatrace.com
2. Browser: Chrome/Edge (latest version)
3. Browser DevTools open (F12) for console monitoring

### Testing Environment
- Demo tenant with easyTravel application running
- Distributed traces available for last 7 days
- At least 10+ external service calls visible

### Test Execution Order
1. Run Core Functionality Tests (TC-001 to TC-003) first
2. Then Visualization Tests (TC-004 to TC-005)
3. Followed by Filtering Tests (TC-006 to TC-010)
4. Configuration Tests (TC-011 to TC-015)
5. Performance Tests (TC-016 to TC-018)
6. Integration Tests (TC-019 to TC-021)
7. Error Handling (TC-022 to TC-024)
8. UI/UX Tests (TC-025 to TC-027)
9. Accessibility (TC-028 to TC-029)
10. Finally Acceptance Test (TC-030)

### Bug Reporting Template
```
BUG ID: BUG-XXX
Test Case: TC-XXX
Severity: [Critical/High/Medium/Low]
Summary: [One-line description]
Steps to Reproduce:
1. [Step 1]
2. [Step 2]
Expected: [What should happen]
Actual: [What actually happened]
Screenshots: [Attach if relevant]
Console Errors: [Copy any errors]
Environment: [Browser, OS, tenant URL]
```

---

*Document Version: 1.0*  
*Last Updated: January 9, 2026*
