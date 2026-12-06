import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  User,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  increment,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  AwardItem,
  DEFAULT_STATUS_LABELS,
  FinanceTransaction,
  Mission,
  MissionCategory,
  PartnerKey,
  WorkspaceConfig,
} from '../types';
import { getTodayISO } from '../utils/gamification';
import { soundEngine } from '../utils/sound';

interface OlarContextValue {
  authReady: boolean;
  user: User | null;
  isLoggedIn: boolean;
  activePartner: PartnerKey;
  setActivePartner: (partner: PartnerKey) => void;
  workspace: WorkspaceConfig | null;
  missions: Mission[];
  transactions: FinanceTransaction[];
  awards: AwardItem[];
  loadingData: boolean;
  authError: string | null;
  authErrorCode: string | null;
  signInWithGoogle: () => Promise<User | null>;
  completeAppLogin: (username: string, pin: string, userOverride?: User | null) => Promise<boolean>;
  logoutApp: () => Promise<void>;
  updateWorkspace: (patch: Partial<WorkspaceConfig>) => Promise<void>;
  registerMiss: (partner: PartnerKey, category: Exclude<MissionCategory, 'outros'>, delta: 1 | -1) => Promise<void>;
  addMission: (mission: Omit<Mission, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  toggleMissionComplete: (mission: Mission) => Promise<void>;
  deleteMission: (missionId: string) => Promise<void>;
  addTransaction: (tx: Omit<FinanceTransaction, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  toggleTransactionPaid: (tx: FinanceTransaction) => Promise<void>;
  deleteTransaction: (txId: string) => Promise<void>;
  addAward: (award: Omit<AwardItem, 'id' | 'ownerId' | 'createdAt'>) => Promise<void>;
  deleteAward: (awardId: string) => Promise<void>;
  seedStarterPack: () => Promise<void>;
}

const OlarContext = createContext<OlarContextValue | null>(null);

const SESSION_UNLOCKED_KEY = 'olar_session_unlocked';
const ACTIVE_PARTNER_KEY = 'olar_active_partner';

export const OlarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [sessionUnlocked, setSessionUnlocked] = useState<boolean>(() => {
    return sessionStorage.getItem(SESSION_UNLOCKED_KEY) === 'true';
  });
  const [activePartner, setActivePartnerState] = useState<PartnerKey>(() => {
    const saved = localStorage.getItem(ACTIVE_PARTNER_KEY);
    return saved === 'partnerB' ? 'partnerB' : 'partnerA';
  });

  const [workspace, setWorkspace] = useState<WorkspaceConfig | null>(null);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [missions, setMissions] = useState<Mission[]>([]);
  const [transactions, setTransactions] = useState<FinanceTransaction[]>([]);
  const [awards, setAwards] = useState<AwardItem[]>([]);
  const [loadingData, setLoadingData] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authErrorCode, setAuthErrorCode] = useState<string | null>(null);

  const setActivePartner = (partner: PartnerKey) => {
    setActivePartnerState(partner);
    localStorage.setItem(ACTIVE_PARTNER_KEY, partner);
  };

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (fbUser) => {
      setUser(fbUser);
      setAuthReady(true);
      if (!fbUser) {
        setWorkspace(null);
        setWorkspaceReady(false);
        setMissions([]);
        setTransactions([]);
        setAwards([]);
        setSessionUnlocked(false);
        sessionStorage.removeItem(SESSION_UNLOCKED_KEY);
      }
    });
    return unsub;
  }, []);

  // Ensure workspace document exists once authenticated with verified email
  useEffect(() => {
    const uid = user?.uid;
    if (!authReady || !uid || !user.emailVerified) {
      setWorkspaceReady(false);
      return;
    }

    let cancelled = false;
    setWorkspaceReady(false);

    const ensureWorkspace = async () => {
      setLoadingData(true);
      const wsPath = `workspaces/${uid}`;
      const wsRef = doc(db, 'workspaces', uid);

      let exists = false;
      try {
        const snap = await getDoc(wsRef);
        exists = snap.exists();
      } catch (err) {
        if (!cancelled) handleFirestoreError(err, OperationType.GET, wsPath);
        return;
      }

      if (!exists) {
        const displayFirst = user.displayName?.split(' ')[0] || 'Ana';
        const initialWs: WorkspaceConfig = {
          ownerId: uid,
          coupleName: 'Nosso Lar',
          partnerAName: displayFirst.slice(0, 50),
          partnerBName: 'Parceiro',
          partnerAUsername:
            displayFirst
              .toLowerCase()
              .replace(/[^a-z0-9]/g, '')
              .slice(0, 30) || 'parceiro1',
          partnerBUsername: 'parceiro2',
          partnerAPin: '',
          partnerBPin: '',
          soundEnabled: true,
          keyboardHintsEnabled: true,
          monthlyBudgetLimit: 5000,
          awardsTitle: 'Copa da Casa',
          statusLabel1: DEFAULT_STATUS_LABELS[0],
          statusLabel2: DEFAULT_STATUS_LABELS[1],
          statusLabel3: DEFAULT_STATUS_LABELS[2],
          statusLabel4: DEFAULT_STATUS_LABELS[3],
          statusLabel5: DEFAULT_STATUS_LABELS[4],
          partnerAMissesCasa: 0,
          partnerAMissesTrabalho: 0,
          partnerAMissesEstudo: 0,
          partnerAMissesFisico: 0,
          partnerBMissesCasa: 0,
          partnerBMissesTrabalho: 0,
          partnerBMissesEstudo: 0,
          partnerBMissesFisico: 0,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        try {
          await setDoc(wsRef, initialWs);
        } catch (err) {
          if (!cancelled) handleFirestoreError(err, OperationType.CREATE, wsPath);
          return;
        }
      }

      if (!cancelled) {
        setWorkspaceReady(true);
        setLoadingData(false);
      }
    };

    ensureWorkspace().catch((err) => {
      setLoadingData(false);
      setAuthError(err instanceof Error ? err.message : String(err));
    });

    return () => {
      cancelled = true;
    };
  }, [authReady, user?.uid, user?.emailVerified, user?.displayName]);

  // Real-time listeners gated on authReady, verified uid, and confirmed parent workspaceReady
  useEffect(() => {
    const uid = user?.uid;
    if (!authReady || !uid || !user.emailVerified || !workspaceReady) return;

    const wsRef = doc(db, 'workspaces', uid);
    const unsubWs = onSnapshot(
      wsRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data() as WorkspaceConfig;
          setWorkspace(data);
          soundEngine.setEnabled(data.soundEnabled);
        }
      },
      (err) => handleFirestoreError(err, OperationType.GET, `workspaces/${uid}`)
    );

    const missionsPath = `workspaces/${uid}/missions`;
    const missionsQ = query(
      collection(db, 'workspaces', uid, 'missions'),
      where('ownerId', '==', uid),
      limit(200)
    );
    const unsubMissions = onSnapshot(
      missionsQ,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<Mission, 'id'>),
        }));
        setMissions(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, missionsPath)
    );

    const txPath = `workspaces/${uid}/transactions`;
    const txQ = query(
      collection(db, 'workspaces', uid, 'transactions'),
      where('ownerId', '==', uid),
      limit(200)
    );
    const unsubTx = onSnapshot(
      txQ,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<FinanceTransaction, 'id'>),
        }));
        items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
        setTransactions(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, txPath)
    );

    const awardsPath = `workspaces/${uid}/awards`;
    const awardsQ = query(
      collection(db, 'workspaces', uid, 'awards'),
      where('ownerId', '==', uid),
      limit(100)
    );
    const unsubAwards = onSnapshot(
      awardsQ,
      (snap) => {
        const items = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AwardItem, 'id'>),
        }));
        items.sort((a, b) => (b.awardedAt || '').localeCompare(a.awardedAt || ''));
        setAwards(items);
      },
      (err) => handleFirestoreError(err, OperationType.LIST, awardsPath)
    );

    return () => {
      unsubWs();
      unsubMissions();
      unsubTx();
      unsubAwards();
    };
  }, [authReady, user?.uid, user?.emailVerified, workspaceReady]);

  const signInWithGoogle = async (): Promise<User | null> => {
    setAuthError(null);
    setAuthErrorCode(null);
    try {
      const res = await signInWithPopup(auth, googleProvider);
      soundEngine.playSuccess();
      return res.user;
    } catch (err) {
      const fbCode = (err as { code?: string })?.code || '';
      const rawMsg = err instanceof Error ? err.message : 'Falha ao entrar com Google.';
      if (fbCode === 'auth/unauthorized-domain' || rawMsg.includes('auth/unauthorized-domain')) {
        setAuthErrorCode('auth/unauthorized-domain');
        setAuthError(
          `O domínio atual (${window.location.hostname}) precisa ser adicionado nos Domínios Autorizados do Firebase Authentication.`
        );
      } else if (fbCode === 'auth/popup-blocked' || rawMsg.includes('auth/popup-blocked')) {
        setAuthErrorCode('auth/popup-blocked');
        setAuthError('O navegador bloqueou o pop-up de login do Google. Permita pop-ups para este site e tente novamente.');
      } else if (fbCode === 'auth/popup-closed-by-user' || rawMsg.includes('auth/popup-closed-by-user')) {
        setAuthErrorCode('auth/popup-closed-by-user');
        setAuthError('A janela de login do Google foi fechada antes da conclusão.');
      } else {
        setAuthErrorCode(fbCode || 'auth/error');
        setAuthError(rawMsg);
      }
      return null;
    }
  };

  const completeAppLogin = async (
    username: string,
    pin: string,
    userOverride?: User | null
  ): Promise<boolean> => {
    setAuthError(null);
    let currentUser = userOverride ?? user;
    if (!currentUser) {
      currentUser = await signInWithGoogle();
      if (!currentUser) return false;
    }

    const cleanUser = username.trim().toLowerCase();
    const cleanPin = pin.trim();

    if (workspace) {
      const matchB =
        cleanUser !== '' &&
        (cleanUser === workspace.partnerBUsername.toLowerCase() ||
          cleanUser === workspace.partnerBName.toLowerCase());
      const matchA =
        cleanUser !== '' &&
        (cleanUser === workspace.partnerAUsername.toLowerCase() ||
          cleanUser === workspace.partnerAName.toLowerCase());

      if (matchB) {
        if (workspace.partnerBPin && workspace.partnerBPin !== cleanPin) {
          setAuthError('Senha incorreta para ' + workspace.partnerBName);
          return false;
        }
        setActivePartner('partnerB');
      } else if (matchA) {
        if (workspace.partnerAPin && workspace.partnerAPin !== cleanPin) {
          setAuthError('Senha incorreta para ' + workspace.partnerAName);
          return false;
        }
        setActivePartner('partnerA');
      } else if (cleanUser !== '') {
        // Allow entering with default partner A if username doesn't conflict with PIN
        if (workspace.partnerAPin && workspace.partnerAPin !== cleanPin) {
          setAuthError('Usuário ou senha inválidos. Verifique em Configurações ou deixe em branco após login Google.');
          return false;
        }
      }
    }

    sessionStorage.setItem(SESSION_UNLOCKED_KEY, 'true');
    setSessionUnlocked(true);
    soundEngine.playSuccess();
    return true;
  };

  const logoutApp = async () => {
    sessionStorage.removeItem(SESSION_UNLOCKED_KEY);
    setSessionUnlocked(false);
    await signOut(auth);
  };

  const updateWorkspace = async (patch: Partial<WorkspaceConfig>) => {
    const uid = user?.uid;
    if (!uid || !workspace) return;
    const path = `workspaces/${uid}`;
    try {
      const payload: Record<string, unknown> = {
        coupleName: (patch.coupleName ?? workspace.coupleName).slice(0, 80),
        partnerAName: (patch.partnerAName ?? workspace.partnerAName).slice(0, 50),
        partnerBName: (patch.partnerBName ?? workspace.partnerBName).slice(0, 50),
        partnerAUsername: (patch.partnerAUsername ?? workspace.partnerAUsername).slice(0, 40),
        partnerBUsername: (patch.partnerBUsername ?? workspace.partnerBUsername).slice(0, 40),
        partnerAPin: (patch.partnerAPin ?? workspace.partnerAPin ?? '').slice(0, 20),
        partnerBPin: (patch.partnerBPin ?? workspace.partnerBPin ?? '').slice(0, 20),
        soundEnabled: patch.soundEnabled ?? workspace.soundEnabled,
        keyboardHintsEnabled: patch.keyboardHintsEnabled ?? workspace.keyboardHintsEnabled,
        monthlyBudgetLimit: Math.max(0, Number(patch.monthlyBudgetLimit ?? workspace.monthlyBudgetLimit)),
        awardsTitle: (patch.awardsTitle ?? workspace.awardsTitle ?? 'Copa da Casa').slice(0, 80),
        statusLabel1: (patch.statusLabel1 ?? workspace.statusLabel1 ?? DEFAULT_STATUS_LABELS[0]).slice(0, 30),
        statusLabel2: (patch.statusLabel2 ?? workspace.statusLabel2 ?? DEFAULT_STATUS_LABELS[1]).slice(0, 30),
        statusLabel3: (patch.statusLabel3 ?? workspace.statusLabel3 ?? DEFAULT_STATUS_LABELS[2]).slice(0, 30),
        statusLabel4: (patch.statusLabel4 ?? workspace.statusLabel4 ?? DEFAULT_STATUS_LABELS[3]).slice(0, 30),
        statusLabel5: (patch.statusLabel5 ?? workspace.statusLabel5 ?? DEFAULT_STATUS_LABELS[4]).slice(0, 30),
        updatedAt: serverTimestamp(),
      };
      await updateDoc(doc(db, 'workspaces', uid), payload);
      soundEngine.playSuccess();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const registerMiss = async (
    partner: PartnerKey,
    category: Exclude<MissionCategory, 'outros'>,
    delta: 1 | -1
  ) => {
    const uid = user?.uid;
    if (!uid || !workspace) return;
    const fieldMap: Record<PartnerKey, Record<Exclude<MissionCategory, 'outros'>, keyof WorkspaceConfig>> = {
      partnerA: {
        casa: 'partnerAMissesCasa',
        trabalho: 'partnerAMissesTrabalho',
        estudo: 'partnerAMissesEstudo',
        fisico: 'partnerAMissesFisico',
      },
      partnerB: {
        casa: 'partnerBMissesCasa',
        trabalho: 'partnerBMissesTrabalho',
        estudo: 'partnerBMissesEstudo',
        fisico: 'partnerBMissesFisico',
      },
    };
    const field = fieldMap[partner][category];
    const currentVal = Number(workspace[field] ?? 0);
    if (delta === -1 && currentVal <= 0) return;

    const path = `workspaces/${uid}`;
    try {
      await updateDoc(doc(db, 'workspaces', uid), {
        [field]: increment(delta),
        updatedAt: serverTimestamp(),
      });
      soundEngine.playSelect();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const addMission = async (
    mission: Omit<Mission, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => {
    const uid = user?.uid;
    if (!uid) return;
    const path = `workspaces/${uid}/missions`;
    try {
      await addDoc(collection(db, 'workspaces', uid, 'missions'), {
        ownerId: uid,
        title: mission.title.trim().slice(0, 120),
        description: (mission.description || '').trim().slice(0, 400),
        category: mission.category,
        subCategory: mission.subCategory.trim().slice(0, 60),
        frequency: mission.frequency,
        activeStartDate: mission.activeStartDate.slice(0, 20),
        activeEndDate: mission.activeEndDate.slice(0, 20),
        assignedTo: mission.assignedTo,
        completed: Boolean(mission.completed),
        completedBy: mission.completedBy || '',
        points: Math.min(500, Math.max(1, Math.round(mission.points || 10))),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      soundEngine.playSuccess();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const toggleMissionComplete = async (mission: Mission) => {
    const uid = user?.uid;
    if (!uid) return;
    const path = `workspaces/${uid}/missions/${mission.id}`;
    const nextCompleted = !mission.completed;
    try {
      await updateDoc(doc(db, 'workspaces', uid, 'missions', mission.id), {
        completed: nextCompleted,
        completedBy: nextCompleted ? activePartner : '',
        updatedAt: serverTimestamp(),
      });
      if (nextCompleted) soundEngine.playSuccess();
      else soundEngine.playSelect();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const deleteMission = async (missionId: string) => {
    const uid = user?.uid;
    if (!uid) return;
    const path = `workspaces/${uid}/missions/${missionId}`;
    try {
      await deleteDoc(doc(db, 'workspaces', uid, 'missions', missionId));
      soundEngine.playSelect();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const addTransaction = async (
    tx: Omit<FinanceTransaction, 'id' | 'ownerId' | 'createdAt' | 'updatedAt'>
  ) => {
    const uid = user?.uid;
    if (!uid) return;
    const path = `workspaces/${uid}/transactions`;
    try {
      await addDoc(collection(db, 'workspaces', uid, 'transactions'), {
        ownerId: uid,
        type: tx.type,
        title: tx.title.trim().slice(0, 120),
        category: tx.category.trim().slice(0, 60),
        amount: Math.max(0.01, Number(tx.amount)),
        date: tx.date.slice(0, 20),
        paymentDate: tx.paymentDate.slice(0, 20),
        isPaid: Boolean(tx.isPaid),
        paidBy: tx.paidBy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      soundEngine.playSuccess();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const toggleTransactionPaid = async (tx: FinanceTransaction) => {
    const uid = user?.uid;
    if (!uid) return;
    const path = `workspaces/${uid}/transactions/${tx.id}`;
    const nextPaid = !tx.isPaid;
    try {
      await updateDoc(doc(db, 'workspaces', uid, 'transactions', tx.id), {
        isPaid: nextPaid,
        paymentDate: nextPaid && !tx.paymentDate ? getTodayISO() : tx.paymentDate,
        updatedAt: serverTimestamp(),
      });
      soundEngine.playSelect();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, path);
    }
  };

  const deleteTransaction = async (txId: string) => {
    const uid = user?.uid;
    if (!uid) return;
    const path = `workspaces/${uid}/transactions/${txId}`;
    try {
      await deleteDoc(doc(db, 'workspaces', uid, 'transactions', txId));
      soundEngine.playSelect();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const addAward = async (award: Omit<AwardItem, 'id' | 'ownerId' | 'createdAt'>) => {
    const uid = user?.uid;
    if (!uid) return;
    const path = `workspaces/${uid}/awards`;
    try {
      await addDoc(collection(db, 'workspaces', uid, 'awards'), {
        ownerId: uid,
        title: award.title.trim().slice(0, 100),
        description: (award.description || '').trim().slice(0, 240),
        winner: award.winner,
        pointsBonus: Math.max(0, Math.min(10000, Number(award.pointsBonus || 0))),
        category: award.category.trim().slice(0, 60),
        awardedAt: award.awardedAt.slice(0, 20),
        createdAt: serverTimestamp(),
      });
      soundEngine.playSuccess();
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const deleteAward = async (awardId: string) => {
    const uid = user?.uid;
    if (!uid) return;
    const path = `workspaces/${uid}/awards/${awardId}`;
    try {
      await deleteDoc(doc(db, 'workspaces', uid, 'awards', awardId));
      soundEngine.playSelect();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const seedStarterPack = async () => {
    const uid = user?.uid;
    if (!uid) return;
    const today = getTodayISO();
    const endMonth = today.slice(0, 7) + '-28';
    const batch = writeBatch(db);

    const starterMissions: Omit<Mission, 'id'>[] = [
      {
        ownerId: uid,
        title: 'Lavar a louça do jantar',
        description: 'Deixar a pia seca e organizada para amanhã.',
        category: 'casa',
        subCategory: 'Cozinha',
        frequency: 'diaria',
        activeStartDate: today,
        activeEndDate: endMonth,
        assignedTo: 'ambos',
        completed: true,
        completedBy: 'partnerA',
        points: 20,
      },
      {
        ownerId: uid,
        title: 'Aspirar a sala e o quarto',
        description: 'Limpeza semanal rápida dos tapetes.',
        category: 'casa',
        subCategory: 'Limpeza',
        frequency: 'semanal',
        activeStartDate: today,
        activeEndDate: endMonth,
        assignedTo: 'partnerB',
        completed: true,
        completedBy: 'partnerB',
        points: 35,
      },
      {
        ownerId: uid,
        title: 'Fazer compras da semana',
        description: 'Frutas, café, aveia e itens de limpeza.',
        category: 'casa',
        subCategory: 'Compras',
        frequency: 'semanal',
        activeStartDate: today,
        activeEndDate: endMonth,
        assignedTo: 'ambos',
        completed: false,
        completedBy: '',
        points: 30,
      },
      {
        ownerId: uid,
        title: 'Fechar relatório da sprint',
        description: 'Revisar pendências do trabalho antes das 18h.',
        category: 'trabalho',
        subCategory: 'Entregas',
        frequency: 'semanal',
        activeStartDate: today,
        activeEndDate: endMonth,
        assignedTo: 'partnerA',
        completed: true,
        completedBy: 'partnerA',
        points: 40,
      },
      {
        ownerId: uid,
        title: 'Ler 20 páginas do livro atual',
        description: 'Leitura noturna sem telas.',
        category: 'estudo',
        subCategory: 'Leitura',
        frequency: 'diaria',
        activeStartDate: today,
        activeEndDate: endMonth,
        assignedTo: 'ambos',
        completed: false,
        completedBy: '',
        points: 25,
      },
      {
        ownerId: uid,
        title: 'Treino de força ou corrida 5km',
        description: 'Manter a constância física da semana.',
        category: 'fisico',
        subCategory: 'Treino',
        frequency: 'semanal',
        activeStartDate: today,
        activeEndDate: endMonth,
        assignedTo: 'partnerB',
        completed: true,
        completedBy: 'partnerB',
        points: 45,
      },
    ];

    starterMissions.forEach((m) => {
      const ref = doc(collection(db, 'workspaces', uid, 'missions'));
      batch.set(ref, { ...m, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    });

    const starterTx: Omit<FinanceTransaction, 'id'>[] = [
      {
        ownerId: uid,
        type: 'ganho',
        title: 'Salário Mensal',
        category: 'Salário',
        amount: 6400,
        date: today,
        paymentDate: today,
        isPaid: true,
        paidBy: 'partnerA',
      },
      {
        ownerId: uid,
        type: 'ganho',
        title: 'Projeto Freelance',
        category: 'Freelance',
        amount: 1850,
        date: today,
        paymentDate: today,
        isPaid: true,
        paidBy: 'partnerB',
      },
      {
        ownerId: uid,
        type: 'gasto',
        title: 'Aluguel e Condomínio',
        category: 'Moradia',
        amount: 2350,
        date: today,
        paymentDate: today,
        isPaid: true,
        paidBy: 'casal',
      },
      {
        ownerId: uid,
        type: 'gasto',
        title: 'Supermercado do Mês',
        category: 'Mercado',
        amount: 890,
        date: today,
        paymentDate: endMonth,
        isPaid: false,
        paidBy: 'casal',
      },
    ];

    starterTx.forEach((t) => {
      const ref = doc(collection(db, 'workspaces', uid, 'transactions'));
      batch.set(ref, { ...t, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
    });

    try {
      await batch.commit();
      soundEngine.playSuccess();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `workspaces/${uid}/seed`);
    }
  };

  const isLoggedIn = Boolean(authReady && user && user.emailVerified && sessionUnlocked);

  return (
    <OlarContext.Provider
      value={{
        authReady,
        user,
        isLoggedIn,
        activePartner,
        setActivePartner,
        workspace,
        missions,
        transactions,
        awards,
        loadingData,
        authError,
        authErrorCode,
        signInWithGoogle,
        completeAppLogin,
        logoutApp,
        updateWorkspace,
        registerMiss,
        addMission,
        toggleMissionComplete,
        deleteMission,
        addTransaction,
        toggleTransactionPaid,
        deleteTransaction,
        addAward,
        deleteAward,
        seedStarterPack,
      }}
    >
      {children}
    </OlarContext.Provider>
  );
};

export function useOlar() {
  const ctx = useContext(OlarContext);
  if (!ctx) throw new Error('useOlar must be used inside OlarProvider');
  return ctx;
}
