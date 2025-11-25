// ABOUTME: Custom alert modal for displaying TA scheduling conflicts
// ABOUTME: Persistent modal that requires user to click OK to dismiss

'use client';

interface ConflictAlertProps {
    isOpen: boolean;
    taName: string;
    conflictStart: string;
    conflictEnd: string;
    onClose: () => void;
}

export default function ConflictAlert({
    isOpen,
    taName,
    conflictStart,
    conflictEnd,
    onClose,
}: ConflictAlertProps) {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
            {/* Backdrop */}
            <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" />

            {/* Modal */}
            <div className="relative bg-slate-800 rounded-lg shadow-2xl border border-red-500/50 max-w-md w-full mx-4 animate-in fade-in zoom-in duration-200">
                {/* Header */}
                <div className="flex items-center gap-3 p-6 border-b border-slate-700">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center">
                        <svg
                            className="w-6 h-6 text-red-500"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                            />
                        </svg>
                    </div>
                    <div>
                        <h3 className="text-lg font-semibold text-white">
                            Scheduling Conflict
                        </h3>
                        <p className="text-sm text-slate-400">
                            Cannot assign TA to this time slot
                        </p>
                    </div>
                </div>

                {/* Content */}
                <div className="p-6">
                    <p className="text-slate-200 leading-relaxed">
                        <span className="font-semibold text-red-400">{taName}</span> is already scheduled with another student from{' '}
                        <span className="font-semibold text-teal-400">{conflictStart}</span> to{' '}
                        <span className="font-semibold text-teal-400">{conflictEnd}</span>.
                    </p>
                    <p className="text-sm text-slate-400 mt-3">
                        Please choose a different time slot or assign a different TA.
                    </p>
                </div>

                {/* Footer */}
                <div className="flex justify-end gap-3 p-6 border-t border-slate-700 bg-slate-850">
                    <button
                        onClick={onClose}
                        className="px-6 py-2.5 bg-red-500 hover:bg-red-600 text-white font-medium rounded-lg transition-colors focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-slate-800"
                    >
                        OK
                    </button>
                </div>
            </div>
        </div>
    );
}
