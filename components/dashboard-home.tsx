import { ArrowRight, BriefcaseBusiness, ChevronRight, Eye, EyeOff, FileText, Link2, Plus, Wallet } from 'lucide-react';
import { useState } from 'react';
import { money, type Contract } from '@/lib/domain';

const statusLabels: Record<Contract['status'], string> = {
  active: 'Active',
  draft: 'Draft',
  pending: 'Awaiting agreement',
  changes_requested: 'Changes requested',
  declined: 'Declined',
  completed: 'Completed',
  disputed: 'Disputed',
  cancelled: 'Cancelled',
};

export function DashboardHome({ name, projects, activeCount, activeValue, pendingCount, onCreate, onJoin, onProjects, onActive, onPending, onProject }: {
  name: string;
  projects: Contract[];
  activeCount: number;
  activeValue: number;
  pendingCount: number;
  onCreate: () => void;
  onJoin: () => void;
  onProjects: () => void;
  onActive: () => void;
  onPending: () => void;
  onProject: (project: Contract) => void;
}) {
  const [showValue, setShowValue] = useState(true);

  return (
    <div className="dashboard-home">
      <header className="dashboard-greeting">
        <div><h1>Hi, {name}.</h1><p>Pick up where you left off or start a new agreement.</p></div>
      </header>

      <section className="dashboard-summary" aria-label="Project summary">
        <div className="dashboard-value">
          <div>
          <span className="dashboard-value-label"><Wallet size={18} /> Active project value</span>
          <div className="dashboard-value-amount">
            <strong>{showValue ? money(activeValue) : '••••••'}</strong>
            <button type="button" aria-label={showValue ? 'Hide project value' : 'Show project value'} onClick={() => setShowValue(!showValue)}>
              {showValue ? <Eye size={19} /> : <EyeOff size={19} />}
            </button>
          </div>
          </div>
          <button className="dashboard-value-link" type="button" onClick={onActive}>View active projects <ArrowRight size={15}/></button>
        </div>
        <section className="dashboard-current" aria-labelledby="dashboard-current-title">
        <h2 id="dashboard-current-title">Current activity</h2>
        <div className="dashboard-counts">
          <button type="button" onClick={onActive}><span>Active projects</span><strong>{activeCount}</strong><ChevronRight size={17} /></button>
          <button type="button" onClick={onPending}><span>Pending agreements</span><strong>{pendingCount}</strong><ChevronRight size={17} /></button>
        </div>
        </section>
      </section>

      <div className="dashboard-grid">
        <section className="dashboard-panel dashboard-activity" aria-labelledby="dashboard-activity-title">
          <header><h2 id="dashboard-activity-title">Recent projects</h2><button type="button" className="text-button" onClick={onProjects}>View all <ArrowRight size={15} /></button></header>
          {projects.length ? <ul>
            {projects.slice(0, 5).map(project => {
              const Icon = project.status === 'active' && project.milestones[0]?.state !== 'unfunded' ? BriefcaseBusiness : FileText;
              return <li key={project.id}>
                <button type="button" className="dashboard-project" onClick={() => onProject(project)}>
                  <span className="dashboard-icon"><Icon size={20} /></span>
                  <span className="dashboard-project-name"><strong>{project.terms.title}</strong><small>{project.terms.skill}</small></span>
                  <span className="dashboard-project-meta"><strong>{money(project.terms.budget)}</strong><small data-status={project.status}>{project.status==='active'&&project.milestones[0]?.state==='unfunded'?'Awaiting funding':statusLabels[project.status]}</small></span>
                  <ChevronRight className="dashboard-project-arrow" size={16} />
                </button>
              </li>;
            })}
          </ul> : <p className="dashboard-empty">Create a contract or join one to see your projects here.</p>}
        </section>

        <section className="dashboard-panel dashboard-actions" aria-labelledby="dashboard-actions-title">
          <header><h2 id="dashboard-actions-title">Quick actions</h2></header>
          <div className="dashboard-action-list">
            <button type="button" className="dashboard-action dashboard-action-primary" onClick={onCreate}>
              <span className="dashboard-icon"><Plus size={22} /></span>
              <span><strong>Create a contract</strong><small>Set terms and share an invitation</small></span>
              <ChevronRight className="dashboard-action-arrow" size={16} />
            </button>
            <button type="button" className="dashboard-action" onClick={onJoin}>
              <span className="dashboard-icon"><Link2 size={21} /></span>
              <span><strong>Join a contract</strong><small>Review an invitation or reference</small></span>
              <ChevronRight className="dashboard-action-arrow" size={16} />
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}
