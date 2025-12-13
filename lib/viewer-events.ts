// Event bus for Babylon viewer communication
type ViewerEventCallback = (data: any) => void;

class ViewerEventBus {
  private listeners: Map<string, ViewerEventCallback[]> = new Map();

  on(event: string, callback: ViewerEventCallback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event)!.push(callback);
    return () => this.off(event, callback);
  }

  off(event: string, callback: ViewerEventCallback) {
    const listeners = this.listeners.get(event);
    if (listeners) {
      const index = listeners.indexOf(callback);
      if (index > -1) listeners.splice(index, 1);
    }
  }

  emit(event: string, data?: any) {
    const listeners = this.listeners.get(event);
    if (listeners) {
      listeners.forEach((callback) => callback(data));
    }
  }
}

export const viewerEvents = new ViewerEventBus();

// Event types
export const VIEWER_EVENTS = {
  SET_COLOR: "set-color",
  SET_CAMERA: "set-camera",
  TAKE_SNAPSHOT: "take-snapshot",
  RESET_VIEW: "reset-view",
} as const;
