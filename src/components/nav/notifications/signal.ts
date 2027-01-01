const listeners = new Set<(publicId: string) => void>();

// Mantém o sino e a lista de convites do perfil em sincronia quando um deles responde
export function onInviteAnswered(callback: (publicId: string) => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function emitInviteAnswered(publicId: string): void {
  listeners.forEach(callback => callback(publicId));
}
