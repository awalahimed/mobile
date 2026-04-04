import { useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'uni_bookmarks';

export function useBookmarks() {
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then(val => {
      if (val) setBookmarks(JSON.parse(val));
      setLoaded(true);
    });
  }, []);

  const save = useCallback(async (ids: string[]) => {
    setBookmarks(ids);
    await AsyncStorage.setItem(KEY, JSON.stringify(ids));
  }, []);

  const toggle = useCallback(async (id: string) => {
    setBookmarks(prev => {
      const next = prev.includes(id) ? prev.filter(b => b !== id) : [...prev, id];
      AsyncStorage.setItem(KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const isBookmarked = useCallback((id: string) => bookmarks.includes(id), [bookmarks]);

  return { bookmarks, toggle, isBookmarked, loaded };
}
