import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import { cloneElement, isValidElement } from 'react';
import { translate } from './translations.js';

const LanguageContext = createContext(null);
const storageKey = 'shilo-production-language';

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      return localStorage.getItem(storageKey) === 'am' ? 'am' : 'en';
    } catch {
      return 'en';
    }
  });
  const setLanguage = useCallback((nextLanguage) => {
    if (nextLanguage === 'en' || nextLanguage === 'am')
      setLanguageState(nextLanguage);
  }, []);
  const t = useCallback((text) => translate(text, language), [language]);

  useEffect(() => {
    document.documentElement.lang = language;
    const metadata =
      language === 'am'
        ? {
            title: 'SHILO Production — በአዲስ አበባ የፎቶግራፍ አንሺና የፊልም ፈጣሪ',
            description:
              'እኔ በአዲስ አበባ፣ ኢትዮጵያ የምኖር የፎቶግራፍና የፊልም ፈጣሪ ነኝ። እውነተኛ አፍታዎችን ለመያዝና ታሪኮችን በጥንቃቄ ለመተረክ ፎቶዎችን፣ ፊልሞችን እና የማህበራዊ ሚዲያ ይዘትን እፈጥራለሁ።',
          }
        : {
            title:
              'SHILO Production — Photographer & Filmmaker in Addis Ababa, Ethiopia',
            description:
              'I am a photographer and filmmaker based in Addis Ababa, Ethiopia. I create photography, films, and social media content that capture genuine moments and tell stories with care.',
          };
    document.title = metadata.title;
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', metadata.description);
    document
      .querySelector('meta[property="og:title"]')
      ?.setAttribute('content', metadata.title);
    document
      .querySelector('meta[property="og:description"]')
      ?.setAttribute('content', metadata.description);
    document
      .querySelector('meta[name="twitter:title"]')
      ?.setAttribute('content', metadata.title);
    document
      .querySelector('meta[name="twitter:description"]')
      ?.setAttribute('content', metadata.description);
    try {
      localStorage.setItem(storageKey, language);
    } catch {
      /* Storage may be unavailable in private browsing. */
    }
  }, [language]);

  return (
    <LanguageContext.Provider
      value={{
        language,
        setLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context)
    throw new Error('useLanguage must be used inside LanguageProvider');
  return context;
}

const untouchedProps = new Set([
  'children',
  'className',
  'id',
  'key',
  'ref',
  'href',
  'src',
  'target',
  'rel',
  'name',
  'type',
  'role',
  'value',
  'style',
  'viewBox',
  'd',
  'fill',
  'stroke',
  'strokeWidth',
  'xmlns',
  'width',
  'height',
  'loading',
  'required',
  'disabled',
  'method',
  'action',
  'rows',
  'size',
  'tabIndex',
  'autoComplete',
  'htmlFor',
  'colSpan',
  'rowSpan',
]);

function translateTree(node, t) {
  if (typeof node === 'string') return t(node);
  if (Array.isArray(node))
    return node.map((child, index) => {
      const translated = translateTree(child, t);
      return isValidElement(translated) && translated.key == null
        ? cloneElement(translated, {
            key: `localized-${index}`,
          })
        : translated;
    });
  if (!isValidElement(node)) return node;

  // prettier-ignore
  const props = {
  };
  for (const [key, value] of Object.entries(node.props)) {
    if (key === 'children') props.children = translateTree(value, t);
    else if (typeof value === 'string' && !untouchedProps.has(key))
      props[key] = t(value);
    else if (isValidElement(value) || Array.isArray(value))
      props[key] = translateTree(value, t);
  }
  return cloneElement(node, props);
}

export function Localized({ children }) {
  const { t } = useLanguage();
  return translateTree(children, t);
}
