# CBL Electronic FX Trading and Monitoring Platform
## System Documentation

---

## Table of Contents
1. [Executive Summary](#executive-summary)
2. [System Overview](#system-overview)
3. [User Roles & Access Control](#user-roles--access-control)
4. [Module Descriptions](#module-descriptions)
5. [Module Interconnections](#module-interconnections)
6. [User Journeys](#user-journeys)
7. [Data Flow Architecture](#data-flow-architecture)
8. [Technical Architecture](#technical-architecture)

---

## Executive Summary

The **CBL Electronic FX Trading and Monitoring Platform** is a centralized system designed to modernize and regulate Liberia's foreign exchange market. It serves a dual purpose:

1. **Centralized Trading Hub**: Mandatory integration point for all licensed FX bureaus, banks, and Mobile Network Operators (MNOs) to execute buy/sell transactions in real-time.

2. **Regulatory Oversight Tool**: Provides Central Bank of Liberia (CBL) officials complete transparency of market activity for monetary policy decisions and market stability.

### Primary Goals
- Reduce informality in the FX market
- Enhance exchange rate accuracy
- Support monetary policy decisions
- Increase regulatory oversight
- Ensure AML/CFT compliance

---

## System Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                    CBL FX TRADING & MONITORING PLATFORM                      │
├─────────────────────────────────────────────────────────────────────────────┤
│                                                                              │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐                   │
│  │   TRADING    │    │  COMPLIANCE  │    │   BACK       │                   │
│  │   HUB        │───▶│  ENGINE      │───▶│   OFFICE     │                   │
│  └──────────────┘    └──────────────┘    └──────────────┘                   │
│         │                   │                   │                            │
│         ▼                   ▼                   ▼                            │
│  ┌──────────────┐    ┌──────────────┐    ┌──────────────┐                   │
│  │   RATE       │    │   ALERTS     │    │   REPORTS    │                   │
│  │   MANAGEMENT │    │   CENTER     │    │   MODULE     │                   │
│  └──────────────┘    └──────────────┘    └──────────────┘                   │
│         │                   │                   │                            │
│         └───────────────────┴───────────────────┘                            │
│                             │                                                │
│                             ▼                                                │
│                    ┌──────────────┐                                          │
│                    │  REGULATORY  │                                          │
│                    │  DASHBOARD   │                                          │
│                    └──────────────┘                                          │
│                                                                              │
└─────────────────────────────────────────────────────────────────────────────┘
```

---

## User Roles & Access Control

The platform implements role-based access control (RBAC) with three primary user types:

### 1. CBL Supervisor
**Access Level**: Full System Access

| Permission | Description |
|------------|-------------|
| Dashboard Access | Real-time monitoring of all market activity |
| Intervention Powers | Freeze accounts, halt suspicious transactions |
| Rate Management | Set stabilization rates, configure rate bands |
| Compliance Review | Review all alerts, initiate investigations |
| Reports | Generate regulatory reports, export data |
| Bureau Management | Approve/suspend bureau licenses |
| Training Administration | Manage training content and assignments |

### 2. FX Bureau Operator
**Access Level**: Operational Access

| Permission | Description |
|------------|-------------|
| Trading Hub | Execute buy/sell transactions |
| Rate View | View current exchange rates |
| Compliance Scorecard | View own compliance metrics |
| Transaction History | View own bureau's transactions |
| Training Portal | Complete mandatory training modules |
| Support Tickets | Submit operational issues |

### 3. MNO Representative
**Access Level**: Reporting Access

| Permission | Description |
|------------|-------------|
| Dashboard View | View aggregated market data |
| Reports | Access compliance and volume reports |
| Rate Feeds | Receive rate information for display |
| Transaction Logs | View MNO-related transactions |

---

## Module Descriptions

### 1. Dashboard (Home)
**Route**: `/`

The central command center providing real-time visibility into market activity.

**Features**:
- Key performance metrics (daily volume, active bureaus, compliance rate)
- Transaction volume charts
- Live exchange rate panel
- Recent transactions table
- Compliance alerts summary
- Geographic bureau distribution map

**Connected Modules**: All modules feed data to the dashboard

---

### 2. Trading Hub
**Route**: `/trading`

The mandatory centralized platform for executing all FX transactions.

**Features**:
- Real-time exchange rate display
- Buy/Sell transaction execution
- Customer verification (integrated with NIR)
- Transaction receipt generation
- Offline transaction queue (for connectivity issues)
- GPS-enabled location capture

**Data Captured per Transaction**:
- Transaction ID
- Currencies involved (USD/LRD)
- Exchange rate applied
- Transaction type (Buy/Sell)
- Amount
- GPS coordinates
- Timestamp
- Bureau identifier
- Customer verification status

**Connected Modules**:
- → Compliance Engine (immediate rule validation)
- → Rate Management (rate data source)
- → Reports (transaction data)
- → Alerts (triggers on suspicious activity)

---

### 3. FX Bureaus Management
**Route**: `/bureaus`

Centralized registry and management of all licensed FX bureaus.

**Features**:
- Bureau registration and onboarding
- License status management
- Operational dashboard per bureau
- Compliance scorecard
- Geographic tracking
- Trading view with transaction history

**Bureau Lifecycle**:
```
Registration → KYC/KYB → AML Check → License Approval → Active Trading → Renewal
```

**Connected Modules**:
- ← Onboarding (new bureau registration)
- → Compliance (scorecard data)
- → Trading Hub (bureau authorization)
- → Reports (bureau performance)

---

### 4. Compliance & Training
**Route**: `/compliance`

Real-time compliance monitoring and operator education.

**Sub-modules**:

#### 4a. CBL Intervention Panel
Exclusive to CBL Supervisors for handling flagged transactions.

**Capabilities**:
- View flagged transactions with full details
- Freeze suspicious accounts
- Initiate on-site examinations
- Issue compliance warnings
- Escalate to law enforcement

#### 4b. Training Portal
Mandatory compliance education for FX bureau operators.

**Features**:
- Micro-learning modules
- Progress tracking
- Certification management
- Training completion tied to license renewal

**Connected Modules**:
- ← Alerts (flagged items for review)
- ← Trading Hub (transaction data for analysis)
- → Bureaus (compliance scores)
- → Reports (compliance metrics)

---

### 5. Rate Management
**Route**: `/rates`

Exchange rate determination and stabilization tools.

**Rate Mechanisms**:

1. **Automated Daily Rate**: Computed from aggregated platform transaction data
2. **CBL Stabilization Rate**: Manually input by CBL for market regulation

**Features**:
- Current rate display
- Historical rate trends
- Rate band configuration
- Rate fluctuation limits
- Rate feed distribution to MNOs

**Connected Modules**:
- ← Trading Hub (transaction data for rate calculation)
- → Trading Hub (current rates for transactions)
- → Reports (rate analytics)
- → External: MNO rate feeds

---

### 6. Alerts Center
**Route**: `/alerts`

Centralized alert management for all system-generated notifications.

**Alert Types**:
| Type | Description | Severity |
|------|-------------|----------|
| AML Alert | Potential money laundering patterns | Critical/High |
| Compliance Violation | Rule breaches (limits, documentation) | High/Medium |
| Geolocation Mismatch | Transaction location differs from registered | Critical |
| Rate Anomaly | Unusual rate deviations | Medium |
| Volume Threshold | Suspicious transaction volumes | High |

**Alert Lifecycle**:
```
Detection → Notification → Investigation → Resolution/Escalation → Closure
```

**Connected Modules**:
- ← Compliance Engine (rule triggers)
- ← Trading Hub (transaction anomalies)
- → Compliance Intervention (action required)
- → Reports (alert analytics)

---

### 7. Reports
**Route**: `/reports`

Comprehensive reporting and analytics module.

**Report Categories**:
- Transaction Reports (daily, weekly, monthly)
- Compliance Reports (violations, resolutions)
- Bureau Performance Reports
- Market Analysis Reports
- Regulatory Submissions

**Features**:
- Custom date range selection
- Export formats (PDF, Excel, CSV)
- Scheduled report generation
- Automated regulatory submissions

**Connected Modules**:
- ← All modules (data aggregation)
- → External: Regulatory bodies, Financial Intelligence Unit

---

### 8. Back Office
**Route**: `/backoffice`

Administrative functions for system management.

**Features**:
- User management
- Bureau approval workflows
- KYC/KYB document review
- System configuration
- Audit trail access
- Support ticket management

**Connected Modules**:
- ← Onboarding (approval workflows)
- → Bureaus (license management)
- → All modules (configuration)

---

### 9. Onboarding
**Route**: `/onboarding`

Multi-step registration process for new entities.

**Onboarding Steps**:
1. Entity Type Selection (Bureau/Bank/MNO)
2. Entity Details Form
3. Directors Information
4. KYC Verification (NIR Integration)
5. AML Compliance Check
6. Role Assignment
7. API Integration Setup
8. Completion & Activation

**Connected Modules**:
- → Back Office (approval workflow)
- → Bureaus (new entity creation)
- → Training (initial training assignment)

---

### 10. Settings
**Route**: `/settings`

User and system preferences.

**Sections**:
- User Preferences (theme, language, notifications)
- Security Settings (password, 2FA)
- API Configuration
- System Preferences (for admins)

---

## Module Interconnections

```
                                    ┌─────────────┐
                                    │  ONBOARDING │
                                    └──────┬──────┘
                                           │
                                           ▼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   RATE      │◀──▶│  TRADING    │───▶│  COMPLIANCE │
│ MANAGEMENT  │    │    HUB      │    │   ENGINE    │
└──────┬──────┘    └──────┬──────┘    └──────┬──────┘
       │                  │                   │
       │                  │                   │
       ▼                  ▼                   ▼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   BUREAUS   │◀──▶│  DASHBOARD  │◀──▶│   ALERTS    │
└──────┬──────┘    └──────┬──────┘    └──────┬──────┘
       │                  │                   │
       │                  │                   │
       ▼                  ▼                   ▼
┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│   TRAINING  │    │   REPORTS   │◀───│ BACK OFFICE │
└─────────────┘    └─────────────┘    └─────────────┘
```

### Key Data Flows

| Source | Destination | Data |
|--------|-------------|------|
| Trading Hub | Compliance Engine | Real-time transaction data |
| Compliance Engine | Alerts | Rule violations, flags |
| Trading Hub | Rate Management | Transaction volumes for rate calculation |
| Rate Management | Trading Hub | Current exchange rates |
| All Modules | Dashboard | Aggregated metrics |
| All Modules | Reports | Historical data |
| Alerts | Compliance (Intervention) | Items requiring action |
| Bureaus | Compliance | Scorecard data |
| Onboarding | Back Office | Approval requests |
| Back Office | Bureaus | License decisions |

---

## User Journeys

### Journey 1: FX Bureau Operator - Daily Operations

```
Login → Dashboard Overview → Trading Hub → Execute Transactions → 
View Receipts → Check Compliance Score → Complete Training → Logout
```

### Journey 2: CBL Supervisor - Monitoring & Intervention

```
Login → Dashboard (Real-time Monitoring) → Review Alerts → 
Investigate Suspicious Activity → Take Intervention Action → 
Generate Reports → Review Bureau Compliance → Logout
```

### Journey 3: New Bureau Onboarding

```
Start Onboarding → Select Entity Type → Enter Details → 
Add Directors → Complete KYC (NIR Verification) → 
AML Check → Assign Roles → Configure API → 
Back Office Review → Approval → Trading Access Granted
```

### Journey 4: Compliance Alert Handling

```
System Detects Anomaly → Alert Generated → Notification Sent → 
Supervisor Reviews → Investigation Started → Evidence Gathered → 
Decision Made (Resolve/Escalate/Freeze) → Action Documented → 
Alert Closed → Report Updated
```

---

## Data Flow Architecture

### Transaction Flow
```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│   BUREAU    │────▶│  TRADING    │────▶│  COMPLIANCE │
│  OPERATOR   │     │    HUB      │     │   ENGINE    │
└─────────────┘     └──────┬──────┘     └──────┬──────┘
                           │                   │
                    ┌──────▼──────┐     ┌──────▼──────┐
                    │  RECEIPT    │     │   ALERT     │
                    │  GENERATED  │     │  (if any)   │
                    └─────────────┘     └─────────────┘
                           │                   │
                           └─────────┬─────────┘
                                     │
                              ┌──────▼──────┐
                              │  IMMUTABLE  │
                              │ AUDIT TRAIL │
                              └─────────────┘
```

### Rate Determination Flow
```
┌─────────────┐     ┌─────────────┐     ┌─────────────┐
│ TRANSACTION │────▶│  AGGREGATE  │────▶│  COMPUTED   │
│    DATA     │     │   ENGINE    │     │    RATE     │
└─────────────┘     └─────────────┘     └──────┬──────┘
                                               │
                    ┌─────────────┐            │
                    │    CBL      │            │
                    │STABILIZATION│────────────┤
                    │    RATE     │            │
                    └─────────────┘            │
                                               ▼
                                        ┌─────────────┐
                                        │   FINAL     │
                                        │   RATE      │
                                        └─────────────┘
```

---

## Technical Architecture

### System Components
- **Frontend**: React + TypeScript + Vite
- **UI Framework**: Tailwind CSS + shadcn/ui
- **State Management**: React Query + Context API
- **Backend**: Lovable Cloud (Supabase)
- **Authentication**: Session-based with role verification
- **Real-time Updates**: WebSocket connections

### Security Measures
- Role-based access control (RBAC)
- Row-level security (RLS) on database
- Encrypted data transmission (HTTPS)
- Audit trail for all actions
- GPS verification for transactions
- Biometric verification integration (NIR)

### External Integrations
| System | Purpose |
|--------|---------|
| National Identification Registry (NIR) | Biometric verification |
| National Payment System | LRD settlements |
| Mobile Network Operators | Rate feeds, compliance reporting |
| Financial Intelligence Unit | AML/CFT reporting |

---

## Appendix: Route Map

| Route | Module | Access |
|-------|--------|--------|
| `/login` | Authentication | Public |
| `/` | Dashboard | All authenticated |
| `/trading` | Trading Hub | Bureau Operators |
| `/bureaus` | FX Bureaus | CBL Supervisors |
| `/compliance` | Compliance & Training | All authenticated |
| `/rates` | Rate Management | CBL Supervisors |
| `/alerts` | Alerts Center | CBL Supervisors |
| `/reports` | Reports | All authenticated |
| `/backoffice` | Back Office | CBL Supervisors |
| `/onboarding` | Onboarding | New entities |
| `/settings` | Settings | All authenticated |

---

*Document Version: 1.0*  
*Last Updated: December 2024*  
*CBL Electronic FX Trading and Monitoring Platform*
