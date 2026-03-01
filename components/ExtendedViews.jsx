// ============================================================================
// NEXUS CRM/ERP - EXTENDED COMPONENTS
// Detailed views for all enterprise modules
// ============================================================================

import React, { useState } from 'react';

// ============================================================================
// ACCOUNTING MODULE
// ============================================================================

export const AccountingDashboard = ({ formatCurrency, formatNumber, Icon, getBadgeClass }) => {
  const [activeTab, setActiveTab] = useState('overview');
  
  const glAccounts = [
    { code: '1000', name: 'Cash', type: 'Asset', balance: 2450000 },
    { code: '1100', name: 'Accounts Receivable', type: 'Asset', balance: 1850000 },
    { code: '1200', name: 'Inventory', type: 'Asset', balance: 980000 },
    { code: '2000', name: 'Accounts Payable', type: 'Liability', balance: -650000 },
    { code: '3000', name: 'Retained Earnings', type: 'Equity', balance: -3200000 },
    { code: '4000', name: 'Revenue', type: 'Revenue', balance: -4500000 },
    { code: '5000', name: 'Cost of Goods Sold', type: 'Expense', balance: 2100000 },
    { code: '6000', name: 'Operating Expenses', type: 'Expense', balance: 970000 },
  ];

  const recentTransactions = [
    { id: 'JE-2024-0142', date: '2024-01-28', description: 'Customer Payment - Acme Corp', debit: 45000, credit: 0, status: 'Posted' },
    { id: 'JE-2024-0141', date: '2024-01-27', description: 'Vendor Bill - Office Supplies', debit: 0, credit: 2500, status: 'Posted' },
    { id: 'JE-2024-0140', date: '2024-01-27', description: 'Payroll - January W2', debit: 125000, credit: 0, status: 'Pending' },
    { id: 'JE-2024-0139', date: '2024-01-26', description: 'Sales Invoice - TechStart', debit: 85000, credit: 0, status: 'Posted' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="dollarSign" /> General Ledger & Accounting</h1>
          <p>Financial management and reporting</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary"><Icon name="fileText" /> Reports</button>
          <button className="btn btn-primary"><Icon name="plus" /> Journal Entry</button>
        </div>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="dollarSign" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(2450000)}</div>
            <div className="metric-label">Cash Balance</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="trendingUp" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(1850000)}</div>
            <div className="metric-label">Accounts Receivable</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="creditCard" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(650000)}</div>
            <div className="metric-label">Accounts Payable</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="activity" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(1430000)}</div>
            <div className="metric-label">Net Income (YTD)</div>
          </div>
        </div>
      </div>

      <div className="tabs">
        {['overview', 'chart-of-accounts', 'journal-entries', 'bank-rec'].map(tab => (
          <div key={tab} className={`tab ${activeTab === tab ? 'active' : ''}`} onClick={() => setActiveTab(tab)}>
            {tab.split('-').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}
          </div>
        ))}
      </div>

      {activeTab === 'overview' && (
        <div className="grid-2">
          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Income Statement (YTD)</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: 600 }}>
                <span>Revenue</span>
                <span style={{ color: 'var(--success)' }}>{formatCurrency(4500000)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ paddingLeft: 16 }}>Product Revenue</span>
                <span>{formatCurrency(3200000)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ paddingLeft: 16 }}>Service Revenue</span>
                <span>{formatCurrency(1300000)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: 600 }}>
                <span>Cost of Goods Sold</span>
                <span style={{ color: 'var(--danger)' }}>({formatCurrency(2100000)})</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: 600, background: 'var(--bg-hover)', margin: '0 -20px', padding: '12px 20px' }}>
                <span>Gross Profit</span>
                <span style={{ color: 'var(--success)' }}>{formatCurrency(2400000)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
                <span>Operating Expenses</span>
                <span style={{ color: 'var(--danger)' }}>({formatCurrency(970000)})</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontWeight: 700, borderTop: '2px solid var(--border)' }}>
                <span>Net Income</span>
                <span style={{ color: 'var(--success)' }}>{formatCurrency(1430000)}</span>
              </div>
            </div>
          </div>

          <div className="card">
            <div className="card-header">
              <h3 className="card-title">Balance Sheet Summary</h3>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: 600, color: 'var(--primary)' }}>
                <span>Total Assets</span>
                <span>{formatCurrency(5280000)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ paddingLeft: 16 }}>Current Assets</span>
                <span>{formatCurrency(4300000)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ paddingLeft: 16 }}>Fixed Assets</span>
                <span>{formatCurrency(980000)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', fontWeight: 600, color: 'var(--danger)' }}>
                <span>Total Liabilities</span>
                <span>{formatCurrency(1650000)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ paddingLeft: 16 }}>Current Liabilities</span>
                <span>{formatCurrency(850000)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                <span style={{ paddingLeft: 16 }}>Long-term Liabilities</span>
                <span>{formatCurrency(800000)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', fontWeight: 700, borderTop: '2px solid var(--border)', color: 'var(--success)' }}>
                <span>Total Equity</span>
                <span>{formatCurrency(3630000)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'chart-of-accounts' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Chart of Accounts</h3>
            <button className="btn btn-sm btn-secondary"><Icon name="plus" /> Add Account</button>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Account Code</th>
                  <th>Account Name</th>
                  <th>Type</th>
                  <th style={{ textAlign: 'right' }}>Balance</th>
                </tr>
              </thead>
              <tbody>
                {glAccounts.map((acc, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500, fontFamily: 'monospace' }}>{acc.code}</td>
                    <td>{acc.name}</td>
                    <td><span className={`badge ${acc.type === 'Asset' ? 'blue' : acc.type === 'Liability' ? 'red' : acc.type === 'Equity' ? 'purple' : acc.type === 'Revenue' ? 'green' : 'yellow'}`}>{acc.type}</span></td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace', color: acc.balance < 0 ? 'var(--danger)' : 'inherit' }}>
                      {acc.balance < 0 ? `(${formatCurrency(Math.abs(acc.balance))})` : formatCurrency(acc.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'journal-entries' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Journal Entries</h3>
            <button className="btn btn-sm btn-primary"><Icon name="plus" /> New Entry</button>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Entry #</th>
                  <th>Date</th>
                  <th>Description</th>
                  <th style={{ textAlign: 'right' }}>Debit</th>
                  <th style={{ textAlign: 'right' }}>Credit</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {recentTransactions.map((tx, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500, fontFamily: 'monospace' }}>{tx.id}</td>
                    <td>{tx.date}</td>
                    <td>{tx.description}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{tx.debit > 0 ? formatCurrency(tx.debit) : '-'}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{tx.credit > 0 ? formatCurrency(tx.credit) : '-'}</td>
                    <td><span className={`badge ${getBadgeClass(tx.status)}`}>{tx.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'bank-rec' && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Bank Reconciliation</h3>
            <button className="btn btn-sm btn-primary"><Icon name="refresh" /> Start Reconciliation</button>
          </div>
          <div className="grid-3" style={{ marginBottom: 20 }}>
            <div style={{ padding: 16, background: 'var(--bg-hover)', borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Bank Statement Balance</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{formatCurrency(2445000)}</div>
            </div>
            <div style={{ padding: 16, background: 'var(--bg-hover)', borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>GL Balance</div>
              <div style={{ fontSize: 20, fontWeight: 700 }}>{formatCurrency(2450000)}</div>
            </div>
            <div style={{ padding: 16, background: 'var(--warning-light)', borderRadius: 8 }}>
              <div style={{ fontSize: 12, color: 'var(--warning)' }}>Difference</div>
              <div style={{ fontSize: 20, fontWeight: 700, color: 'var(--warning)' }}>{formatCurrency(5000)}</div>
            </div>
          </div>
          <p style={{ color: 'var(--text-secondary)', fontSize: 13 }}>Last reconciled: January 15, 2024</p>
        </div>
      )}
    </>
  );
};

// ============================================================================
// MANUFACTURING MODULE
// ============================================================================

export const ManufacturingDashboard = ({ formatCurrency, formatNumber, Icon, getBadgeClass }) => {
  const workOrders = [
    { id: 'WO-2024-0089', product: 'Widget Pro X500', qty: 500, status: 'In Progress', progress: 65, due: '2024-02-05' },
    { id: 'WO-2024-0090', product: 'Gadget Plus V2', qty: 250, status: 'Scheduled', progress: 0, due: '2024-02-08' },
    { id: 'WO-2024-0091', product: 'Component Assembly A', qty: 1000, status: 'In Progress', progress: 40, due: '2024-02-10' },
    { id: 'WO-2024-0088', product: 'Widget Pro X500', qty: 300, status: 'Completed', progress: 100, due: '2024-01-28' },
  ];

  const bomItems = [
    { sku: 'RAW-001', name: 'Steel Sheet 4x8', qty: 2, unit: 'ea', cost: 45.00 },
    { sku: 'RAW-002', name: 'Circuit Board PCB', qty: 1, unit: 'ea', cost: 28.50 },
    { sku: 'RAW-003', name: 'Fastener Kit', qty: 1, unit: 'kit', cost: 12.00 },
    { sku: 'RAW-004', name: 'Wiring Harness', qty: 1, unit: 'ea', cost: 35.00 },
    { sku: 'RAW-005', name: 'Enclosure Plastic', qty: 1, unit: 'ea', cost: 18.50 },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="factory" /> Manufacturing</h1>
          <p>Work orders, BOM, and production management</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary"><Icon name="layers" /> BOM</button>
          <button className="btn btn-primary"><Icon name="plus" /> New Work Order</button>
        </div>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="clipboard" /></div>
          <div className="metric-content">
            <div className="metric-value">12</div>
            <div className="metric-label">Active Work Orders</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="check" /></div>
          <div className="metric-content">
            <div className="metric-value">847</div>
            <div className="metric-label">Units Completed (MTD)</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="clock" /></div>
          <div className="metric-content">
            <div className="metric-value">94.2%</div>
            <div className="metric-label">On-Time Delivery</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="activity" /></div>
          <div className="metric-content">
            <div className="metric-value">98.5%</div>
            <div className="metric-label">Quality Rate</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Active Work Orders</h3>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Work Order</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Progress</th>
                  <th>Status</th>
                  <th>Due</th>
                </tr>
              </thead>
              <tbody>
                {workOrders.map((wo, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500, fontFamily: 'monospace' }}>{wo.id}</td>
                    <td>{wo.product}</td>
                    <td>{formatNumber(wo.qty)}</td>
                    <td style={{ width: 120 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ flex: 1 }}>
                          <div className={`progress-fill ${wo.progress === 100 ? 'green' : 'blue'}`} style={{ width: `${wo.progress}%` }}></div>
                        </div>
                        <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{wo.progress}%</span>
                      </div>
                    </td>
                    <td><span className={`badge ${getBadgeClass(wo.status)}`}>{wo.status}</span></td>
                    <td>{wo.due}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Bill of Materials - Widget Pro X500</h3>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Component</th>
                  <th>Qty</th>
                  <th>Unit</th>
                  <th style={{ textAlign: 'right' }}>Cost</th>
                </tr>
              </thead>
              <tbody>
                {bomItems.map((item, i) => (
                  <tr key={i}>
                    <td style={{ fontFamily: 'monospace', fontSize: 12 }}>{item.sku}</td>
                    <td>{item.name}</td>
                    <td>{item.qty}</td>
                    <td>{item.unit}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>${item.cost.toFixed(2)}</td>
                  </tr>
                ))}
                <tr style={{ fontWeight: 600, background: 'var(--bg-hover)' }}>
                  <td colSpan={4}>Total Unit Cost</td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>${bomItems.reduce((s, i) => s + i.cost * i.qty, 0).toFixed(2)}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
};

// ============================================================================
// HR & PAYROLL MODULE
// ============================================================================

export const HRPayrollDashboard = ({ formatCurrency, formatNumber, Icon, getBadgeClass, getAvatarColor, getInitials }) => {
  const employees = [
    { name: 'Sarah Johnson', dept: 'Engineering', title: 'Senior Developer', status: 'Active', salary: 145000, startDate: '2021-03-15' },
    { name: 'Mike Williams', dept: 'Sales', title: 'Account Executive', status: 'Active', salary: 95000, startDate: '2022-06-01' },
    { name: 'Emily Davis', dept: 'Marketing', title: 'Marketing Manager', status: 'Active', salary: 110000, startDate: '2020-09-22' },
    { name: 'John Smith', dept: 'Engineering', title: 'DevOps Engineer', status: 'Active', salary: 135000, startDate: '2023-01-10' },
    { name: 'Lisa Chen', dept: 'Finance', title: 'Controller', status: 'Active', salary: 125000, startDate: '2019-11-05' },
  ];

  const payrollRuns = [
    { period: 'Jan 2024 - W4', employees: 47, gross: 485000, net: 342000, status: 'Completed', date: '2024-01-26' },
    { period: 'Jan 2024 - W3', employees: 47, gross: 485000, net: 342000, status: 'Completed', date: '2024-01-19' },
    { period: 'Jan 2024 - W2', employees: 46, gross: 478000, net: 337000, status: 'Completed', date: '2024-01-12' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="userCheck" /> HR & Payroll</h1>
          <p>Employee management and payroll processing</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary"><Icon name="dollarSign" /> Run Payroll</button>
          <button className="btn btn-primary"><Icon name="plus" /> Add Employee</button>
        </div>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="users" /></div>
          <div className="metric-content">
            <div className="metric-value">47</div>
            <div className="metric-label">Total Employees</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="userCheck" /></div>
          <div className="metric-content">
            <div className="metric-value">3</div>
            <div className="metric-label">New Hires (MTD)</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="dollarSign" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(485000)}</div>
            <div className="metric-label">Monthly Payroll</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="calendar" /></div>
          <div className="metric-content">
            <div className="metric-value">12</div>
            <div className="metric-label">PTO Requests</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Employee Directory</h3>
            <input type="text" className="form-control" placeholder="Search employees..." style={{ width: 200 }} />
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Employee</th>
                  <th>Department</th>
                  <th>Title</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp, i) => (
                  <tr key={i}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div className="avatar avatar-sm" style={{ background: getAvatarColor(emp.name) }}>{getInitials(emp.name)}</div>
                        <span style={{ fontWeight: 500 }}>{emp.name}</span>
                      </div>
                    </td>
                    <td>{emp.dept}</td>
                    <td>{emp.title}</td>
                    <td><span className={`badge ${getBadgeClass(emp.status)}`}>{emp.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Payroll Runs</h3>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Period</th>
                  <th>Employees</th>
                  <th style={{ textAlign: 'right' }}>Gross</th>
                  <th style={{ textAlign: 'right' }}>Net</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {payrollRuns.map((run, i) => (
                  <tr key={i}>
                    <td style={{ fontWeight: 500 }}>{run.period}</td>
                    <td>{run.employees}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(run.gross)}</td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(run.net)}</td>
                    <td><span className={`badge ${getBadgeClass(run.status)}`}>{run.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Department Headcount</h3>
        </div>
        <div className="grid-4">
          {[
            { dept: 'Engineering', count: 18, color: 'var(--primary)' },
            { dept: 'Sales', count: 12, color: 'var(--success)' },
            { dept: 'Marketing', count: 8, color: 'var(--purple)' },
            { dept: 'Operations', count: 5, color: 'var(--warning)' },
            { dept: 'Finance', count: 4, color: 'var(--cyan)' },
          ].map((d, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'var(--bg-hover)', borderRadius: 8 }}>
              <div style={{ width: 8, height: 40, borderRadius: 4, background: d.color }}></div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700 }}>{d.count}</div>
                <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{d.dept}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

// ============================================================================
// INVENTORY MODULE
// ============================================================================

export const InventoryDashboard = ({ formatCurrency, formatNumber, Icon, getBadgeClass }) => {
  const inventoryItems = [
    { sku: 'PRD-001', name: 'Widget Pro X500', warehouse: 'Main', onHand: 450, available: 420, reorder: 100, cost: 85.00, status: 'In Stock' },
    { sku: 'PRD-002', name: 'Gadget Plus V2', warehouse: 'Main', onHand: 280, available: 250, reorder: 75, cost: 125.00, status: 'In Stock' },
    { sku: 'PRD-003', name: 'Component Kit A', warehouse: 'East', onHand: 45, available: 40, reorder: 50, cost: 45.00, status: 'Low Stock' },
    { sku: 'PRD-004', name: 'Accessory Pack', warehouse: 'Main', onHand: 0, available: 0, reorder: 25, cost: 22.00, status: 'Out of Stock' },
    { sku: 'PRD-005', name: 'Premium Bundle', warehouse: 'West', onHand: 180, available: 175, reorder: 40, cost: 250.00, status: 'In Stock' },
  ];

  const warehouses = [
    { name: 'Main Warehouse', location: 'Chicago, IL', items: 1245, value: 2850000, utilization: 78 },
    { name: 'East Distribution', location: 'Newark, NJ', items: 856, value: 1450000, utilization: 65 },
    { name: 'West Hub', location: 'Los Angeles, CA', items: 632, value: 980000, utilization: 52 },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="package" /> Inventory Management</h1>
          <p>Stock levels, warehouses, and inventory tracking</p>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="btn btn-secondary"><Icon name="truck" /> Transfer</button>
          <button className="btn btn-primary"><Icon name="plus" /> Receive Stock</button>
        </div>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="package" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatNumber(2733)}</div>
            <div className="metric-label">Total SKUs</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="dollarSign" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(5280000)}</div>
            <div className="metric-label">Total Value</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="alertCircle" /></div>
          <div className="metric-content">
            <div className="metric-value">23</div>
            <div className="metric-label">Low Stock Items</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon red"><Icon name="x" /></div>
          <div className="metric-content">
            <div className="metric-value">8</div>
            <div className="metric-label">Out of Stock</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Inventory Items</h3>
          <div style={{ display: 'flex', gap: 8 }}>
            <input type="text" className="form-control" placeholder="Search SKU or name..." style={{ width: 200 }} />
            <select className="form-control" style={{ width: 150 }}>
              <option>All Warehouses</option>
              <option>Main Warehouse</option>
              <option>East Distribution</option>
              <option>West Hub</option>
            </select>
          </div>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>SKU</th>
                <th>Item Name</th>
                <th>Warehouse</th>
                <th style={{ textAlign: 'right' }}>On Hand</th>
                <th style={{ textAlign: 'right' }}>Available</th>
                <th style={{ textAlign: 'right' }}>Reorder Point</th>
                <th style={{ textAlign: 'right' }}>Unit Cost</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {inventoryItems.map((item, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500, fontFamily: 'monospace' }}>{item.sku}</td>
                  <td>{item.name}</td>
                  <td>{item.warehouse}</td>
                  <td style={{ textAlign: 'right' }}>{formatNumber(item.onHand)}</td>
                  <td style={{ textAlign: 'right' }}>{formatNumber(item.available)}</td>
                  <td style={{ textAlign: 'right', color: item.onHand <= item.reorder ? 'var(--danger)' : 'inherit' }}>{formatNumber(item.reorder)}</td>
                  <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>${item.cost.toFixed(2)}</td>
                  <td>
                    <span className={`badge ${item.status === 'In Stock' ? 'green' : item.status === 'Low Stock' ? 'yellow' : 'red'}`}>
                      {item.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Warehouse Overview</h3>
        </div>
        <div className="grid-3">
          {warehouses.map((wh, i) => (
            <div key={i} style={{ padding: 16, border: '1px solid var(--border)', borderRadius: 8 }}>
              <div style={{ fontWeight: 600, marginBottom: 4 }}>{wh.name}</div>
              <div style={{ fontSize: 12, color: 'var(--text-secondary)', marginBottom: 12 }}>{wh.location}</div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 13 }}>Items</span>
                <span style={{ fontWeight: 600 }}>{formatNumber(wh.items)}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                <span style={{ fontSize: 13 }}>Value</span>
                <span style={{ fontWeight: 600 }}>{formatCurrency(wh.value)}</span>
              </div>
              <div style={{ marginTop: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                  <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Utilization</span>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{wh.utilization}%</span>
                </div>
                <div className="progress-bar">
                  <div className={`progress-fill ${wh.utilization > 80 ? 'yellow' : 'blue'}`} style={{ width: `${wh.utilization}%` }}></div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
};

// ============================================================================
// AI INSIGHTS MODULE
// ============================================================================

export const AIInsightsDashboard = ({ formatCurrency, formatNumber, formatPercent, Icon, getBadgeClass }) => {
  const predictions = [
    { type: 'Deal', name: 'Acme Corp Enterprise', prediction: 'Win', confidence: 87, value: 250000 },
    { type: 'Deal', name: 'TechStart Platform', prediction: 'At Risk', confidence: 62, value: 85000 },
    { type: 'Churn', name: 'GlobalSys Inc', prediction: 'High Risk', confidence: 78, arr: 120000 },
    { type: 'Upsell', name: 'DataFlow Ltd', prediction: 'Likely', confidence: 82, potential: 45000 },
  ];

  const insights = [
    { icon: 'trendingUp', title: 'Pipeline Growing', description: 'Pipeline is up 23% vs last quarter. Focus on closing deals in Negotiation stage.', impact: 'High' },
    { icon: 'alertCircle', title: 'Stalled Deals Detected', description: '8 deals have been in Discovery for 30+ days. Consider re-engagement campaigns.', impact: 'Medium' },
    { icon: 'users', title: 'Lead Score Optimization', description: 'Leads from webinars convert 2.3x better. Increase webinar marketing budget.', impact: 'High' },
    { icon: 'dollarSign', title: 'Pricing Opportunity', description: 'Enterprise tier customers show 15% higher retention. Consider upsell campaign.', impact: 'Medium' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="brain" /> AI Insights & Predictions</h1>
          <p>Machine learning powered business intelligence</p>
        </div>
        <button className="btn btn-primary"><Icon name="refresh" /> Refresh Predictions</button>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="brain" /></div>
          <div className="metric-content">
            <div className="metric-value">94.2%</div>
            <div className="metric-label">Model Accuracy</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="trendingUp" /></div>
          <div className="metric-content">
            <div className="metric-value">47</div>
            <div className="metric-label">Active Predictions</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="alertCircle" /></div>
          <div className="metric-content">
            <div className="metric-value">12</div>
            <div className="metric-label">Action Items</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="dollarSign" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatCurrency(850000)}</div>
            <div className="metric-label">Predicted Revenue</div>
          </div>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">AI Predictions</h3>
          </div>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Name</th>
                  <th>Prediction</th>
                  <th>Confidence</th>
                  <th style={{ textAlign: 'right' }}>Value</th>
                </tr>
              </thead>
              <tbody>
                {predictions.map((p, i) => (
                  <tr key={i}>
                    <td><span className={`badge ${p.type === 'Deal' ? 'blue' : p.type === 'Churn' ? 'red' : 'green'}`}>{p.type}</span></td>
                    <td style={{ fontWeight: 500 }}>{p.name}</td>
                    <td><span className={`badge ${p.prediction === 'Win' || p.prediction === 'Likely' ? 'green' : p.prediction === 'At Risk' || p.prediction === 'High Risk' ? 'red' : 'yellow'}`}>{p.prediction}</span></td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                        <div className="progress-bar" style={{ width: 60 }}>
                          <div className={`progress-fill ${p.confidence >= 80 ? 'green' : p.confidence >= 60 ? 'yellow' : 'red'}`} style={{ width: `${p.confidence}%` }}></div>
                        </div>
                        <span style={{ fontSize: 12 }}>{p.confidence}%</span>
                      </div>
                    </td>
                    <td style={{ textAlign: 'right', fontFamily: 'monospace' }}>{formatCurrency(p.value || p.arr || p.potential)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Actionable Insights</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {insights.map((insight, i) => (
              <div key={i} style={{ padding: 12, border: '1px solid var(--border)', borderRadius: 8, display: 'flex', gap: 12 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)', flexShrink: 0 }}>
                  <Icon name={insight.icon} size={18} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontWeight: 600, fontSize: 13 }}>{insight.title}</span>
                    <span className={`badge ${insight.impact === 'High' ? 'red' : 'yellow'}`}>{insight.impact}</span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', margin: 0 }}>{insight.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
};

// ============================================================================
// INTEGRATIONS MODULE
// ============================================================================

export const IntegrationsDashboard = ({ formatNumber, Icon, getBadgeClass }) => {
  const connectors = [
    { name: 'Salesforce', category: 'CRM', status: 'Connected', lastSync: '5 mins ago', records: 45280 },
    { name: 'QuickBooks', category: 'Accounting', status: 'Connected', lastSync: '15 mins ago', records: 12450 },
    { name: 'Stripe', category: 'Payments', status: 'Connected', lastSync: '2 mins ago', records: 8920 },
    { name: 'HubSpot', category: 'Marketing', status: 'Disconnected', lastSync: '2 days ago', records: 0 },
    { name: 'Slack', category: 'Communication', status: 'Connected', lastSync: '1 min ago', records: 0 },
    { name: 'Google Workspace', category: 'Productivity', status: 'Connected', lastSync: '10 mins ago', records: 3240 },
  ];

  const webhooks = [
    { name: 'New Deal Alert', url: 'https://hooks.slack.com/...', events: ['opportunity.created'], status: 'Active' },
    { name: 'Invoice Webhook', url: 'https://api.accounting.com/...', events: ['invoice.created', 'invoice.paid'], status: 'Active' },
    { name: 'Lead Notification', url: 'https://api.marketing.com/...', events: ['lead.created'], status: 'Paused' },
  ];

  return (
    <>
      <div className="page-header">
        <div>
          <h1><Icon name="share2" /> Integrations</h1>
          <p>Connect and sync with external applications</p>
        </div>
        <button className="btn btn-primary"><Icon name="plus" /> Add Integration</button>
      </div>

      <div className="grid-4">
        <div className="metric-card">
          <div className="metric-icon blue"><Icon name="share2" /></div>
          <div className="metric-content">
            <div className="metric-value">12</div>
            <div className="metric-label">Active Integrations</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon green"><Icon name="check" /></div>
          <div className="metric-content">
            <div className="metric-value">{formatNumber(69890)}</div>
            <div className="metric-label">Records Synced</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon purple"><Icon name="zap" /></div>
          <div className="metric-content">
            <div className="metric-value">8</div>
            <div className="metric-label">Active Webhooks</div>
          </div>
        </div>
        <div className="metric-card">
          <div className="metric-icon yellow"><Icon name="alertCircle" /></div>
          <div className="metric-content">
            <div className="metric-value">2</div>
            <div className="metric-label">Needs Attention</div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Connected Apps</h3>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Application</th>
                <th>Category</th>
                <th>Status</th>
                <th>Last Sync</th>
                <th style={{ textAlign: 'right' }}>Records</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {connectors.map((c, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{c.name}</td>
                  <td><span className="badge gray">{c.category}</span></td>
                  <td><span className={`badge ${c.status === 'Connected' ? 'green' : 'red'}`}>{c.status}</span></td>
                  <td style={{ color: 'var(--text-secondary)', fontSize: 12 }}>{c.lastSync}</td>
                  <td style={{ textAlign: 'right' }}>{c.records > 0 ? formatNumber(c.records) : '-'}</td>
                  <td>
                    <button className="icon-btn"><Icon name="settings" size={16} /></button>
                    <button className="icon-btn"><Icon name="refresh" size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Webhooks</h3>
          <button className="btn btn-sm btn-secondary"><Icon name="plus" /> New Webhook</button>
        </div>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Endpoint</th>
                <th>Events</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {webhooks.map((wh, i) => (
                <tr key={i}>
                  <td style={{ fontWeight: 500 }}>{wh.name}</td>
                  <td style={{ fontFamily: 'monospace', fontSize: 11, color: 'var(--text-secondary)' }}>{wh.url}</td>
                  <td>{wh.events.map((e, j) => <span key={j} className="badge blue" style={{ marginRight: 4 }}>{e}</span>)}</td>
                  <td><span className={`badge ${wh.status === 'Active' ? 'green' : 'yellow'}`}>{wh.status}</span></td>
                  <td>
                    <button className="icon-btn"><Icon name="edit" size={16} /></button>
                    <button className="icon-btn"><Icon name="trash" size={16} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
};

export default {
  AccountingDashboard,
  ManufacturingDashboard,
  HRPayrollDashboard,
  InventoryDashboard,
  AIInsightsDashboard,
  IntegrationsDashboard,
};
