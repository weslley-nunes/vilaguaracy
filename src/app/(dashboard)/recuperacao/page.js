"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { ExamService } from "@/services/examService";
import Link from "next/link";
import {
    RotateCcw,
    FileText,
    Loader2,
    Users,
    CheckCircle2,
    Clock,
    PlusCircle,
    Printer,
    UserCheck
} from "lucide-react";

export default function RecuperacaoPage() {
    const { user, activeRole } = useAuth();
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);

    const isManagement =
        activeRole === "gestao" ||
        activeRole === "coordenador" ||
        user?.role === "gestao" ||
        user?.role === "coordenador";

    useEffect(() => {
        if (user) {
            loadRecoveryExams();
        }
    }, [user, activeRole]);

    const loadRecoveryExams = async () => {
        setLoading(true);
        try {
            const list = isManagement
                ? await ExamService.listAll()
                : await ExamService.listByTeacher(user.uid);

            const recoveryList = (list || []).filter(
                (exam) =>
                    exam.bimester === "Recuperação" ||
                    (exam.title || "").toLowerCase().includes("recuperação")
            );
            setExams(recoveryList);
        } catch (error) {
            console.error("Erro ao carregar avaliações de recuperação:", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-[60vh] gap-4">
                <Loader2 className="animate-spin text-vg-dark" size={44} />
                <p className="text-gray-500 font-medium">Carregando avaliações de recuperação...</p>
            </div>
        );
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8 animate-fade-in">
            <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-black text-gray-800 dark:text-white flex items-center gap-3">
                        <RotateCcw className="text-vg-dark" size={30} />
                        Avaliações de Recuperação
                    </h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-1">
                        Gerencie e insira as questões das provas de recuperação por dia e disciplina.
                    </p>
                </div>

                {isManagement && (
                    <Link href="/builder" className="btn btn-primary flex items-center gap-2 self-start md:self-auto">
                        <PlusCircle size={18} />
                        Nova Avaliação
                    </Link>
                )}
            </header>

            {exams.length === 0 ? (
                <div className="bg-white dark:bg-white/5 rounded-3xl p-16 border-2 border-dashed border-gray-200 dark:border-white/10 text-center">
                    <RotateCcw className="mx-auto text-gray-300 mb-4" size={56} />
                    <h3 className="text-xl font-bold text-gray-700 dark:text-gray-300">
                        Nenhuma avaliação de recuperação disponível
                    </h3>
                    <p className="text-gray-500 mt-2">
                        Quando houver avaliações de recuperação vinculadas à sua conta ou turma, elas aparecerão aqui.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {exams.map((exam) => {
                        const collaborators = exam.collaborators || [];
                        const totalQuota = collaborators.reduce((sum, c) => sum + (Number(c.quota) || 0), 0);
                        const totalQuestions = exam.questions?.length || 0;
                        const overallPct = totalQuota > 0 ? Math.min(100, Math.round((totalQuestions / totalQuota) * 100)) : 0;

                        return (
                            <div
                                key={exam.id}
                                className="bg-white dark:bg-gray-800/80 rounded-2xl border border-gray-100 dark:border-white/10 shadow-sm hover:shadow-md transition-all p-6 flex flex-col justify-between gap-6"
                            >
                                <div className="space-y-4">
                                    <div className="flex items-start justify-between gap-3">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2 mb-2">
                                                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300">
                                                    Recuperação
                                                </span>
                                                <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-gray-100 text-gray-700 dark:bg-white/10 dark:text-gray-300">
                                                    {exam.className}
                                                </span>
                                                {exam.shortId && (
                                                    <span className="px-2.5 py-1 rounded-full text-xs font-mono font-bold bg-vg-light/40 text-vg-dark dark:bg-vg-dark/20 dark:text-vg-light">
                                                        #{exam.shortId}
                                                    </span>
                                                )}
                                            </div>
                                            <h2 className="text-lg font-bold text-gray-900 dark:text-white leading-snug">
                                                {exam.title}
                                            </h2>
                                            {exam.studentName && (
                                                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1 flex items-center gap-1.5 font-medium">
                                                    <UserCheck size={15} className="text-vg-dark" />
                                                    Aluno: {exam.studentName}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Progresso geral */}
                                    <div className="bg-gray-50 dark:bg-black/20 rounded-xl p-3.5 border border-gray-100 dark:border-white/5">
                                        <div className="flex items-center justify-between text-xs font-bold text-gray-600 dark:text-gray-300 mb-2">
                                            <span className="flex items-center gap-1.5">
                                                <FileText size={14} />
                                                Progresso Total da Prova
                                            </span>
                                            <span>
                                                {totalQuestions} / {totalQuota || totalQuestions} questões ({overallPct}%)
                                            </span>
                                        </div>
                                        <div className="w-full h-2 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                                            <div
                                                className="h-full bg-vg-dark transition-all duration-300"
                                                style={{ width: `${overallPct}%` }}
                                            />
                                        </div>
                                    </div>

                                    {/* Blocos por disciplina / professor */}
                                    <div className="space-y-2.5">
                                        <h3 className="text-xs font-bold uppercase tracking-wider text-gray-400 flex items-center gap-1.5">
                                            <Users size={14} />
                                            Disciplinas e Professores
                                        </h3>
                                        <div className="space-y-2">
                                            {collaborators.map((collab) => {
                                                const current = (exam.questions || []).filter(
                                                    (q) => q.ownerId === collab.userId
                                                ).length;
                                                const quota = Number(collab.quota) || 10;
                                                const done = current >= quota;
                                                const isMe = user?.uid === collab.userId;

                                                return (
                                                    <div
                                                        key={`${exam.id}-${collab.userId}-${collab.subject}`}
                                                        className={`flex items-center justify-between p-3 rounded-xl border text-sm ${
                                                            isMe
                                                                ? "bg-vg-light/20 border-vg-dark/30 dark:bg-vg-dark/15 dark:border-vg-dark/40"
                                                                : "bg-gray-50/70 border-gray-100 dark:bg-white/5 dark:border-white/5"
                                                        }`}
                                                    >
                                                        <div className="min-w-0 pr-3">
                                                            <p className="font-bold text-gray-800 dark:text-white truncate">
                                                                {collab.subject}
                                                                {isMe && (
                                                                    <span className="ml-2 text-[10px] uppercase px-1.5 py-0.5 rounded bg-vg-dark text-white">
                                                                        Você
                                                                    </span>
                                                                )}
                                                            </p>
                                                            <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                                                                {collab.name}
                                                            </p>
                                                        </div>
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            <span
                                                                className={`text-xs font-bold px-2.5 py-1 rounded-lg flex items-center gap-1 ${
                                                                    done
                                                                        ? "bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300"
                                                                        : "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300"
                                                                }`}
                                                            >
                                                                {done ? <CheckCircle2 size={13} /> : <Clock size={13} />}
                                                                {current}/{quota}
                                                            </span>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center justify-end gap-3 pt-4 border-t border-gray-100 dark:border-white/10">
                                    <Link
                                        href={`/builder?id=${exam.id}`}
                                        className="btn btn-primary flex items-center gap-2 text-sm"
                                    >
                                        <PlusCircle size={16} />
                                        Inserir Questões / Imprimir
                                    </Link>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
