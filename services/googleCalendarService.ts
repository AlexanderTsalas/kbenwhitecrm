
const getEnvVar = (key: string, fallback: string) => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key];
  }
  return fallback;
};

// Updated with provided credentials
const CLIENT_ID = '344314814256-n5jrbbftgif42vqbkgflgu051obd5bfp.apps.googleusercontent.com';
const API_KEY = 'AIzaSyB7rO3iFGf7Vpi2Vk1tubnVrQKJBbgRLpQ';

const DISCOVERY_DOC = 'https://www.googleapis.com/discovery/v1/apis/calendar/v3/rest';
const SCOPES = 'https://www.googleapis.com/auth/calendar';

let tokenClient: any;
let gapiInited = false;
let gisInited = false;

const extractError = (err: any): string => {
    if (err instanceof Error) return err.message;
    if (typeof err === 'string') return err;
    // Google API often returns error in result.error.message or error.message
    if (err?.result?.error?.message) return err.result.error.message;
    if (err?.error?.message) return err.error.message;
    if (err?.message) return err.message;
    // Fallback to stringify if it's an object we don't recognize
    try {
        return JSON.stringify(err);
    } catch {
        return 'Unknown error occurred';
    }
};

export const initGoogleCalendar = (callback: (isInited: boolean) => void) => {
  const gapiLoaded = () => {
    window.gapi.load('client', async () => {
      try {
        await window.gapi.client.init({
            apiKey: API_KEY,
            discoveryDocs: [DISCOVERY_DOC],
        });
        gapiInited = true;
        if (gisInited) callback(true);
      } catch (err) {
        console.error("GAPI Init Error:", JSON.stringify(err));
      }
    });
  };

  const gisLoaded = () => {
    try {
        tokenClient = window.google.accounts.oauth2.initTokenClient({
        client_id: CLIENT_ID,
        scope: SCOPES,
        callback: '', // defined later in handleAuthClick
        });
        gisInited = true;
        if (gapiInited) callback(true);
    } catch (err) {
        console.error("GIS Init Error:", JSON.stringify(err));
    }
  };

  // Load scripts dynamically if not present
  if (!window.gapi) {
    const script = document.createElement('script');
    script.src = 'https://apis.google.com/js/api.js';
    script.onload = gapiLoaded;
    script.onerror = () => console.error("Failed to load gapi script");
    document.body.appendChild(script);
  } else {
    gapiLoaded();
  }

  if (!window.google) {
      const script = document.createElement('script');
      script.src = 'https://accounts.google.com/gsi/client';
      script.onload = gisLoaded;
      script.onerror = () => console.error("Failed to load gsi script");
      document.body.appendChild(script);
  } else {
      gisLoaded();
  }
};

export const handleAuthClick = () => {
  return new Promise<void>((resolve, reject) => {
    if (!tokenClient) {
        reject(new Error("Google Identity Services not initialized. Please refresh the page."));
        return;
    }

    tokenClient.callback = async (resp: any) => {
      if (resp.error) {
        reject(new Error(JSON.stringify(resp)));
      }
      resolve();
    };

    if (window.gapi.client.getToken() === null) {
      tokenClient.requestAccessToken({ prompt: 'consent' });
    } else {
      tokenClient.requestAccessToken({ prompt: '' });
    }
  });
};

export const handleSignoutClick = () => {
  const token = window.gapi.client.getToken();
  if (token !== null) {
    window.google.accounts.oauth2.revoke(token.access_token);
    window.gapi.client.setToken('');
  }
};

export const getCalendarList = async () => {
  try {
    const response = await window.gapi.client.calendar.calendarList.list();
    return response.result.items;
  } catch (err: any) {
    console.error('Error fetching calendar list', err);
    throw new Error(extractError(err));
  }
};

export const listUpcomingEvents = async (calendarIds: string[] = ['primary']) => {
  try {
    const allEventsPromises = calendarIds.map(async (calendarId) => {
        try {
            const request = {
                'calendarId': calendarId,
                'timeMin': (new Date()).toISOString(),
                'showDeleted': false,
                'singleEvents': true,
                'maxResults': 50,
                'orderBy': 'startTime',
            };
            const response = await window.gapi.client.calendar.events.list(request);
            return response.result.items.map((item: any) => ({ ...item, calendarId }));
        } catch (e) {
            console.warn(`Failed to fetch events for calendar ${calendarId}`, e);
            // Don't fail entire list if one calendar fails (e.g. permission issue)
            return [];
        }
    });

    const results = await Promise.all(allEventsPromises);
    return results.flat();
  } catch (err: any) {
    console.error('Error fetching events', err);
    throw new Error(extractError(err));
  }
};

export const createCalendarEvent = async (event: any, calendarId: string = 'primary') => {
    try {
        const response = await window.gapi.client.calendar.events.insert({
            'calendarId': calendarId,
            'resource': event
        });
        return response.result;
    } catch (err: any) {
        console.error("Error creating event", err);
        throw new Error(extractError(err));
    }
};

export const updateCalendarEvent = async (eventId: string, event: any, calendarId: string = 'primary') => {
    try {
        const response = await window.gapi.client.calendar.events.update({
            'calendarId': calendarId,
            'eventId': eventId,
            'resource': event
        });
        return response.result;
    } catch (err: any) {
        console.error("Error updating event", err);
        throw new Error(extractError(err));
    }
};

export const deleteCalendarEvent = async (eventId: string, calendarId: string = 'primary') => {
    try {
        await window.gapi.client.calendar.events.delete({
            'calendarId': calendarId,
            'eventId': eventId
        });
    } catch (err: any) {
        console.error("Error deleting event", err);
        throw new Error(extractError(err));
    }
};
