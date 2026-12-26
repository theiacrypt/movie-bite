import { useState, useEffect, useCallback, useRef } from 'react';
import { getSocket, getStoredPlayerId } from '../services/socket.js';
import { RoomState, UserVote, RoomSettings } from '../types/game.js';

function clearActiveRoomFromStorageAndUrl() {
  if (typeof localStorage !== 'undefined') {
    localStorage.removeItem('movie_bite_active_room');
  }
  if (typeof window !== 'undefined') {
    const url = new URL(window.location.href);
    if (url.searchParams.has('room')) {
      url.searchParams.delete('room');
      window.history.replaceState({}, '', url.toString());
    }
  }
}

export function useRoom() {
  const [room, setRoom] = useState<RoomState | null>(null);
  const [playerId, setPlayerId] = useState<string>(() => getStoredPlayerId());
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  const socketRef = useRef(getSocket());
  const playerIdRef = useRef<string>(playerId);
  const activeRoomCodeRef = useRef<string | null>(null);
  const isLeavingRef = useRef<boolean>(false);

  useEffect(() => {
    playerIdRef.current = playerId;
  }, [playerId]);

  useEffect(() => {
    const socket = socketRef.current;

    setIsConnected(socket.connected);

    const onConnect = () => {
      setIsConnected(true);
      setError(null);
    };

    const onDisconnect = () => {
      setIsConnected(false);
    };

    const handleRoomUpdated = (updatedRoom: RoomState) => {
      // Guard 1: Ignore broadcasts while/after explicitly leaving
      if (isLeavingRef.current) {
        return;
      }

      // Guard 2: Ignore updates for rooms we are not actively in
      if (!updatedRoom?.code || !activeRoomCodeRef.current || activeRoomCodeRef.current !== updatedRoom.code) {
        return;
      }

      // Guard 3: If this player is no longer in updatedRoom.players, treat as left/removed
      const currentPid = playerIdRef.current || getStoredPlayerId();
      if (Array.isArray(updatedRoom.players) && !updatedRoom.players.some(p => p.id === currentPid)) {
        activeRoomCodeRef.current = null;
        clearActiveRoomFromStorageAndUrl();
        setRoom(null);
        return;
      }

      setRoom(updatedRoom);
      setError(null);
      if (typeof localStorage !== 'undefined' && updatedRoom.code) {
        localStorage.setItem('movie_bite_active_room', updatedRoom.code);
      }
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('room_updated', handleRoomUpdated);

    // Auto-reconnect ONLY when returning/reloading the user's own saved room.
    // For a fresh invite link (?room=XXXX where savedCode !== urlCode), stay on
    // WelcomeScreen with the code pre-filled so the friend can pick name & avatar.
    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const urlCode = urlParams.get('room')?.toUpperCase().trim();
      const savedCode = localStorage.getItem('movie_bite_active_room')?.toUpperCase().trim();
      const codeToReconnect = urlCode
        ? (savedCode === urlCode ? urlCode : '')
        : (savedCode || '');

      const savedName = localStorage.getItem('movie_bite_player_name') || 'Gast';
      const savedAvatar = localStorage.getItem('movie_bite_player_avatar') || 'film';

      if (codeToReconnect && !activeRoomCodeRef.current) {
        isLeavingRef.current = false;
        console.log(`[useRoom] Automatische Wiederverbindung zu Raum [${codeToReconnect}]...`);
        socket.emit('join_room', {
          code: codeToReconnect,
          name: savedName,
          avatar: savedAvatar,
          playerId: getStoredPlayerId()
        }, (res: any) => {
          if (isLeavingRef.current) {
            return;
          }
          if (res && res.success) {
            isLeavingRef.current = false;
            activeRoomCodeRef.current = res.room.code;
            playerIdRef.current = res.playerId;
            setRoom(res.room);
            setPlayerId(res.playerId);
            localStorage.setItem('movie_bite_active_room', res.room.code);
          } else {
            // Room might be expired or not found
            activeRoomCodeRef.current = null;
            clearActiveRoomFromStorageAndUrl();
          }
        });
      }
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('room_updated', handleRoomUpdated);
    };
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const createRoom = useCallback((name: string, avatar: string, settings?: Partial<RoomSettings>) => {
    console.log(`[useRoom] createRoom aufgerufen: Name="${name}", Avatar="${avatar}"`, settings);
    isLeavingRef.current = false;
    setLoading(true);
    setError(null);
    const socket = socketRef.current;

    const performCreate = () => {
      console.log('[useRoom] Sende create_room über Socket...');
      const timeout = setTimeout(() => {
        setLoading(false);
        console.error('[useRoom] Timeout bei create_room');
        setError('Server antwortet nicht. Bitte stelle sicher, dass der Server läuft.');
      }, 6000);

      socket.emit('create_room', { name, avatar, settings }, (res: any) => {
        clearTimeout(timeout);
        setLoading(false);
        console.log('[useRoom] Antwort auf create_room:', res);
        if (res && res.success) {
          isLeavingRef.current = false;
          activeRoomCodeRef.current = res.room.code;
          playerIdRef.current = res.playerId;
          setRoom(res.room);
          setPlayerId(res.playerId);
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('movie_bite_active_room', res.room.code);
            localStorage.setItem('movie_bite_player_name', name);
            localStorage.setItem('movie_bite_player_avatar', avatar);
          }
        } else {
          setError(res?.error || 'Fehler beim Erstellen des Raumes');
        }
      });
    };

    performCreate();
  }, []);

  const joinRoom = useCallback((code: string, name: string, avatar: string) => {
    const cleanCode = code.trim().toUpperCase();
    console.log(`[useRoom] joinRoom aufgerufen: Code="${cleanCode}", Name="${name}", Avatar="${avatar}"`);
    isLeavingRef.current = false;
    setLoading(true);
    setError(null);
    const socket = socketRef.current;

    const performJoin = () => {
      console.log(`[useRoom] Sende join_room für Code="${cleanCode}" über Socket...`);
      const timeout = setTimeout(() => {
        setLoading(false);
        console.error(`[useRoom] Timeout bei join_room für Code="${cleanCode}"`);
        setError('Server antwortet nicht. Bitte überprüfe den Raumcode oder deine Verbindung.');
      }, 6000);

      socket.emit('join_room', { code: cleanCode, name, avatar, playerId: getStoredPlayerId() }, (res: any) => {
        clearTimeout(timeout);
        setLoading(false);
        console.log(`[useRoom] Antwort auf join_room [${cleanCode}]:`, res);
        if (res && res.success) {
          isLeavingRef.current = false;
          activeRoomCodeRef.current = res.room.code;
          playerIdRef.current = res.playerId;
          setRoom(res.room);
          setPlayerId(res.playerId);
          if (typeof localStorage !== 'undefined') {
            localStorage.setItem('movie_bite_active_room', res.room.code);
            localStorage.setItem('movie_bite_player_name', name);
            localStorage.setItem('movie_bite_player_avatar', avatar);
          }
        } else {
          setError(res?.error || 'Raum nicht gefunden');
          activeRoomCodeRef.current = null;
          clearActiveRoomFromStorageAndUrl();
        }
      });
    };

    performJoin();
  }, []);

  const updateSettings = useCallback((settings: Partial<RoomSettings>) => {
    const socket = socketRef.current;
    socket.emit('update_settings', settings, (res: any) => {
      if (res && !res.success && res.error) {
        setError(res.error);
      }
    });
  }, []);

  const toggleReady = useCallback(() => {
    const socket = socketRef.current;
    socket.emit('toggle_ready');
  }, []);

  const startPhase = useCallback((phase: string) => {
    const socket = socketRef.current;
    socket.emit('start_phase', phase);
  }, []);

  const addMovie = useCallback((movie: any) => {
    const socket = socketRef.current;
    socket.emit('add_movie', movie, (res: any) => {
      if (res && !res.success && res.error) {
        setError(res.error);
      }
    });
  }, []);

  const removeMovie = useCallback((movieId: string) => {
    const socket = socketRef.current;
    socket.emit('remove_movie', movieId);
  }, []);

  const submitVotes = useCallback((votes: UserVote[]) => {
    const socket = socketRef.current;
    socket.emit('submit_votes', votes);
  }, []);

  const restartGame = useCallback(() => {
    const socket = socketRef.current;
    socket.emit('restart_game');
  }, []);

  const leaveRoom = useCallback(() => {
    isLeavingRef.current = true;
    activeRoomCodeRef.current = null;
    clearActiveRoomFromStorageAndUrl();
    setRoom(null);
    setError(null);

    const socket = socketRef.current;
    if (socket && socket.connected) {
      socket.emit('leave_room', {}, () => {});
    } else {
      socket?.disconnect();
    }
  }, []);

  return {
    room,
    playerId,
    error,
    clearError,
    loading,
    isConnected,
    createRoom,
    joinRoom,
    updateSettings,
    toggleReady,
    startPhase,
    addMovie,
    removeMovie,
    submitVotes,
    restartGame,
    leaveRoom
  };
}
