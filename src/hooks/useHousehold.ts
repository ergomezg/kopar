import { useCallback, useEffect, useState } from 'react';
import { INITIAL_HOUSEHOLD, INITIAL_MEMBERS } from '../data';
import { Household, Member, SplitType } from '../types';
import { OnboardingData } from '../components/auth/OnboardingWizard';
import {
  getInitialsAvatar,
  sanitizeCurrentMember,
  sanitizeHousehold,
  sanitizeMembersList,
} from '../utils/storageSanitizers';
import {
  deleteMemberRemote,
  joinHouseholdByCode,
  transferAdminRemote,
  updateHouseholdFields,
} from '../services/koparApi';

export interface AuthUserPayload {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: 'admin' | 'member';
  householdName?: string;
  householdCode?: string;
  currency?: string;
  isCloudAuth?: boolean;
}

interface UseHouseholdOptions {
  isCloudSession?: boolean;
}

export function useHousehold({ isCloudSession = false }: UseHouseholdOptions = {}) {
  const [household, setHousehold] = useState<Household>(() => {
    const saved = localStorage.getItem('splithome_household');
    if (saved) {
      try {
        const sanitized = sanitizeHousehold(JSON.parse(saved));
        if (sanitized) return sanitized;
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_HOUSEHOLD;
  });

  const [members, setMembers] = useState<Member[]>(() => {
    const saved = localStorage.getItem('splithome_members');
    if (saved) {
      try {
        const sanitized = sanitizeMembersList(JSON.parse(saved));
        if (sanitized.length > 0) return sanitized;
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_MEMBERS;
  });

  const [currentMember, setCurrentMember] = useState<Member>(() => {
    const saved = localStorage.getItem('splithome_current_member');
    if (saved) {
      try {
        const sanitized = sanitizeCurrentMember(JSON.parse(saved));
        if (sanitized) return sanitized;
      } catch (e) {
        console.error(e);
      }
    }
    return INITIAL_MEMBERS[0];
  });

  useEffect(() => {
    localStorage.setItem('splithome_household', JSON.stringify(household));
  }, [household]);

  useEffect(() => {
    localStorage.setItem('splithome_members', JSON.stringify(members));
  }, [members]);

  useEffect(() => {
    localStorage.setItem('splithome_current_member', JSON.stringify(currentMember));
  }, [currentMember]);

  const hydrateHouseholdFromCloud = useCallback(
    (cloudHousehold: Household, cloudMembers: Member[], cloudCurrentMember: Member) => {
      setHousehold(cloudHousehold);
      setMembers(cloudMembers);
      setCurrentMember(cloudCurrentMember);
    },
    []
  );

  const handleTransferAdmin = (newAdminMemberId: string) => {
    const updatedMembers = members.map((m) => ({
      ...m,
      role: m.id === newAdminMemberId ? ('admin' as const) : ('member' as const),
    }));
    setMembers(updatedMembers);
    setHousehold((prev) => ({
      ...prev,
      members: prev.members.map((m) => ({
        ...m,
        role: m.id === newAdminMemberId ? ('admin' as const) : ('member' as const),
      })),
    }));
    setCurrentMember((prev) => ({
      ...prev,
      role: prev.id === newAdminMemberId ? 'admin' : 'member',
    }));

    if (isCloudSession) {
      transferAdminRemote(newAdminMemberId).catch((err) =>
        console.error('Error transfiriendo administrador en Supabase:', err)
      );
    }
  };

  const handleInviteMember = (email: string, name: string) => {
    // Business rule: only 1 admin allowed. Any new member is strictly a 'member'.
    // En modo nube, los nuevos integrantes se unen usando el código del hogar (join_household_by_code).
    const newMember: Member = {
      id: `user_${Date.now()}`,
      name,
      email,
      avatar: `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80`,
      role: 'member',
      status: 'pending',
    };
    setMembers((prev) => [...prev, newMember]);
    setHousehold((prev) => ({
      ...prev,
      members: [...prev.members, newMember],
    }));
  };

  const handleJoinByCode = async (code: string, memberName: string, memberEmail: string, memberAvatar?: string) => {
    if (!isCloudSession) return null;
    return joinHouseholdByCode({
      code,
      memberName,
      memberEmail,
      memberAvatar: memberAvatar || getInitialsAvatar(memberName),
    });
  };

  const handleDeleteMember = (memberId: string) => {
    // Cannot delete the only admin
    const target = members.find((m) => m.id === memberId);
    if (target?.role === 'admin') {
      return;
    }
    const updated = members.filter((m) => m.id !== memberId);
    setMembers(updated);
    setHousehold((prev) => ({
      ...prev,
      members: prev.members.filter((m) => m.id !== memberId),
    }));

    if (currentMember.id === memberId) {
      const adminMember = updated.find((m) => m.role === 'admin') || updated[0];
      if (adminMember) {
        setCurrentMember(adminMember);
      }
    }

    if (isCloudSession) {
      deleteMemberRemote(memberId).catch((err) =>
        console.error('Error eliminando miembro en Supabase:', err)
      );
    }
  };

  const handleUpdateHouseholdName = (newName: string) => {
    setHousehold((prev) => ({ ...prev, name: newName }));
    if (isCloudSession) {
      updateHouseholdFields(household.id, { name: newName }).catch((err) =>
        console.error('Error actualizando nombre del hogar en Supabase:', err)
      );
    }
  };

  const handleUpdateSplitRule = (rule: SplitType) => {
    setHousehold((prev) => ({ ...prev, defaultSplitRule: rule }));
    if (isCloudSession) {
      updateHouseholdFields(household.id, { default_split_rule: rule }).catch((err) =>
        console.error('Error actualizando regla de división en Supabase:', err)
      );
    }
  };

  const handleUpdateCurrency = (curr: string) => {
    setHousehold((prev) => ({ ...prev, currency: curr }));
    if (isCloudSession) {
      updateHouseholdFields(household.id, { currency: curr }).catch((err) =>
        console.error('Error actualizando moneda en Supabase:', err)
      );
    }
  };

  const handleUpdateCoverImage = (newCoverUrl: string) => {
    setHousehold((prev) => ({ ...prev, coverImage: newCoverUrl }));
    if (isCloudSession) {
      updateHouseholdFields(household.id, { cover_image: newCoverUrl }).catch((err) =>
        console.error('Error actualizando portada en Supabase:', err)
      );
    }
  };

  const applyAuthUser = (userData: AuthUserPayload) => {
    const existingIndex = members.findIndex(
      (m) => m.email.toLowerCase() === userData.email.toLowerCase()
    );
    if (existingIndex >= 0) {
      setCurrentMember(members[existingIndex]);
    } else if (userData.role === 'admin') {
      const normalizedMembers = members.map((m) => ({ ...m, role: 'member' as const }));
      const newMember: Member = {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        avatar: userData.avatar,
        role: 'admin',
        status: 'active',
      };
      setMembers([newMember, ...normalizedMembers]);
      setCurrentMember(newMember);
      setHousehold((prev) => ({
        ...prev,
        members: [newMember, ...prev.members.map((m) => ({ ...m, role: 'member' as const }))],
      }));
    } else {
      const newMember: Member = {
        id: userData.id,
        name: userData.name,
        email: userData.email,
        avatar: userData.avatar,
        role: 'member',
        status: 'active',
      };
      setMembers((prev) => [newMember, ...prev]);
      setCurrentMember(newMember);
      setHousehold((prev) => ({
        ...prev,
        members: [newMember, ...prev.members],
      }));
    }

    if (userData.householdName) {
      setHousehold((prev) => ({ ...prev, name: userData.householdName! }));
    }

    if (userData.currency) {
      setHousehold((prev) => ({ ...prev, currency: userData.currency! }));
    }
  };

  const applyOnboardingHousehold = (data: OnboardingData) => {
    const now = Date.now();
    const adminAvatar = data.creatorAvatar || getInitialsAvatar(data.creatorName);
    const adminMember: Member = {
      id: `user_${now}`,
      name: data.creatorName,
      email: data.creatorEmail,
      avatar: adminAvatar,
      role: 'admin',
      status: 'active',
    };

    const invitedMembersList: Member[] = data.invitedMembers.map((inv, idx) => ({
      id: `user_${now + idx + 1}`,
      name: inv.name,
      email: inv.email,
      avatar: getInitialsAvatar(inv.name),
      role: 'member',
      status: 'active',
    }));

    const allHouseholdMembers: Member[] = [adminMember, ...invitedMembersList];

    const newHousehold: Household = {
      id: `hh_${now}`,
      name: data.householdName,
      code: `KOPAR-${Math.floor(1000 + Math.random() * 9000)}`,
      currency: data.currency,
      defaultSplitRule: data.defaultSplitRule || '50_50',
      createdDate: new Date().toISOString().split('T')[0],
      members: allHouseholdMembers,
      coverImage:
        data.coverImage ||
        'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&auto=format&fit=crop&q=80',
    };

    setHousehold(newHousehold);
    setMembers(allHouseholdMembers);
    setCurrentMember(adminMember);

    // Immediate synchronous write to localStorage to guarantee data persistence
    localStorage.setItem('splithome_household', JSON.stringify(newHousehold));
    localStorage.setItem('splithome_members', JSON.stringify(allHouseholdMembers));
    localStorage.setItem('splithome_current_member', JSON.stringify(adminMember));

    return { newHousehold, adminMember, invitedMembersList, allHouseholdMembers };
  };

  const resetHousehold = () => {
    setHousehold(INITIAL_HOUSEHOLD);
    setMembers(INITIAL_MEMBERS);
    setCurrentMember(INITIAL_MEMBERS[0]);
  };

  return {
    household,
    members,
    currentMember,
    setCurrentMember,
    hydrateHouseholdFromCloud,
    handleTransferAdmin,
    handleInviteMember,
    handleJoinByCode,
    handleDeleteMember,
    handleUpdateHouseholdName,
    handleUpdateSplitRule,
    handleUpdateCurrency,
    handleUpdateCoverImage,
    applyAuthUser,
    applyOnboardingHousehold,
    resetHousehold,
  };
}
