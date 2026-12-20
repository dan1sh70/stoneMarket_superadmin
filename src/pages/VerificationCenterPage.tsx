import React, { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Search,
  Filter,
  CheckCircle,
  XCircle,
  FileText,
  Building,
  RefreshCw,
  ExternalLink
} from 'lucide-react';
import { superAdminService } from '../services/superAdminService';
import { Pagination } from '../components/Pagination';

import { useNavigate } from 'react-router-dom';
import { PageSkeleton } from '../components/PageSkeleton';
export const VerificationCenterPage: React.FC = () => {
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);
  const [totalItems, setTotalItems] = useState(0);

  const loadPending = async (page = currentPage, limit = pageSize) => {
    setIsLoading(true);
    try {
      const data = await superAdminService.getBusinesses({ page, limit, is_verified: false });
      const payload = data?.data || data;
      const list = Array.isArray(payload) ? payload : payload?.items || payload?.businesses || [];
      setBusinesses(list.filter((b: any) => !b.is_verified));
      setTotalItems(payload?.total ?? list.length);
    } catch (err) {
      console.error('Failed to load pending verifications', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadPending(currentPage, pageSize);
  }, [currentPage, pageSize]);

  const handleApprove = async (id: string) => {
    try {
      await superAdminService.verifyBusiness(id, {
        is_verified: true,
        verification_status: 'approved',
        gstVerified: true,
        documentsVerified: true,
      });
      setActionMessage('Enterprise verification approved and badge issued.');
      loadPending();
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Approval failed.');
    }
  };

  const handleReject = async (id: string) => {
    try {
      await superAdminService.verifyBusiness(id, {
        is_verified: false,
        verification_status: 'rejected',
        gstVerified: false,
        documentsVerified: false,
      });
      setActionMessage('Verification status revoked.');
      loadPending();
      setTimeout(() => setActionMessage(null), 3000);
    } catch (err: any) {
      alert(err?.response?.data?.message || 'Rejection failed.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-text-primary tracking-tight">Verification Center</h1>
          <p className="text-xs text-text-secondary mt-0.5">
            Audit and approve GST registrations, trade certificates, and enterprise credentials
          </p>
        </div>
        <button
          onClick={() => loadPending(currentPage, pageSize)}
          className="p-2 border border-surface-border bg-white rounded-lg text-slate-600 hover:text-primary transition-all text-xs font-semibold flex items-center space-x-1"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Queue</span>
        </button>
      </div>

      {actionMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center space-x-2">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{actionMessage}</span>
        </div>
      )}

      {/* Queue Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {isLoading ? (
          <div className="col-span-full">
            <PageSkeleton variant="cards" rows={6} />
          </div>
        ) : businesses.length === 0 ? (
          <div className="col-span-full py-12 text-center text-slate-400 text-xs">
            No enterprises requiring verification review.
          </div>
        ) : (
          businesses.map((b) => {
            const name = b.company_name || b.businessName || 'Industrial Vendor';
            const gst = b.gst_number || b.gstNumber || 'Not Uploaded';
            const verified = b.is_verified || b.badges?.verified;
            return (
              <div
                key={b._id}
                onClick={() => navigate(`/businesses/${b._id}`)}
                className="bg-white p-5 rounded-2xl border border-surface-border shadow-card flex flex-col justify-between space-y-4 cursor-pointer hover:border-primary/50 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
                      {(b.business_type || 'industrial').replace(/_/g, ' ')}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        verified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {verified ? 'Verified' : 'Pending Review'}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-text-primary line-clamp-1">{name}</h3>
                  <p className="text-xs text-slate-500 mt-1">Location: {b.address?.state || 'Rajasthan, India'}</p>

                  <div className="mt-4 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-500 font-medium">GST Registration:</span>
                      <span className="font-mono font-bold text-slate-800">{gst}</span>
                    </div>

                    {/* Verification Documents & Certificates */}
                    <div className="pt-2 border-t border-slate-200/60">
                      <span className="text-[11px] font-bold text-slate-600 block mb-1.5">Submitted Documents:</span>
                      {(() => {
                        const docs: { title: string; url: string; type?: string }[] = [];

                        if (b.business_registration?.document_url) {
                          docs.push({ title: b.business_registration.registration_type || 'Business Registration', url: b.business_registration.document_url });
                        }
                        if (b.verification_steps?.gst?.certificate_url) {
                          docs.push({ title: 'GST Certificate', url: b.verification_steps.gst.certificate_url });
                        }
                        if (b.verification_steps?.business?.document_url) {
                          docs.push({ title: 'Trade / Registration Doc', url: b.verification_steps.business.document_url });
                        }
                        if (b.verification_steps?.bank?.cheque_document_url) {
                          docs.push({ title: 'Cancelled Cheque', url: b.verification_steps.bank.cheque_document_url });
                        }
                        if (Array.isArray(b.verification_documents)) {
                          b.verification_documents.forEach((d: any) => {
                            if (d.url) {
                              docs.push({ title: d.title || d.document_name || d.document_type || 'Certificate', url: d.url });
                            }
                          });
                        }

                        if (docs.length === 0) {
                          return (
                            <div className="p-2 rounded-lg bg-amber-50/60 border border-amber-200/50 text-[11px] text-amber-800 flex items-center justify-between">
                              <span>No document uploaded yet</span>
                              <span className="text-[10px] bg-amber-100 text-amber-900 font-bold px-1.5 py-0.5 rounded">
                                Awaiting Upload
                              </span>
                            </div>
                          );
                        }

                        return (
                          <div className="space-y-1.5">
                            {docs.map((doc, idx) => (
                              <div
                                key={idx}
                                className="flex items-center justify-between p-2 bg-white rounded-lg border border-slate-200 hover:border-primary transition-all text-[11px]"
                              >
                                <div className="flex items-center space-x-1.5 truncate pr-2">
                                  <FileText className="w-3.5 h-3.5 text-primary shrink-0" />
                                  <span className="font-semibold text-slate-800 truncate">{doc.title}</span>
                                </div>
                                <a
                                  href={doc.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={(e) => e.stopPropagation()}
                                  className="text-primary hover:text-primary-hover font-bold flex items-center space-x-0.5 shrink-0 bg-primary/5 hover:bg-primary/10 px-2 py-0.5 rounded transition-colors"
                                >
                                  <span>View</span>
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              </div>
                            ))}
                          </div>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                <div
                  onClick={(e) => e.stopPropagation()}
                  className="flex items-center space-x-2 pt-2 border-t border-surface-border"
                >
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleApprove(b._id);
                    }}
                    className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition-colors flex items-center justify-center space-x-1"
                  >
                    <CheckCircle className="w-3.5 h-3.5" />
                    <span>Approve</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReject(b._id);
                    }}
                    className="flex-1 py-2 bg-slate-100 hover:bg-red-50 hover:text-red-600 text-slate-700 rounded-xl text-xs font-bold transition-colors flex items-center justify-center space-x-1"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Reject</span>
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {businesses.length > 0 && (
        <div className="bg-white rounded-2xl border border-surface-border overflow-hidden shadow-sm">
          <Pagination
            currentPage={currentPage}
            totalItems={totalItems || businesses.length}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
            pageSizeOptions={[6, 9, 15, 30]}
            itemLabel="enterprises"
          />
        </div>
      )}
    </div>
  );
};

