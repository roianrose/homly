import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  ImageBackground,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

type Listing = {
  id: string;
  title: string;
  city: string;
  countryCode: string;
  nightlyPrice: string | number;
  currency: string;
  maxGuests: number;
  photos?: { processedUrl?: string | null; originalUrl: string }[];
};

type Tab = 'Explore' | 'Wishlist' | 'Trips' | 'Inbox' | 'Profile';

const API_URL = process.env.EXPO_PUBLIC_API_URL?.replace(/\/$/, '');
const olive = '#747d63';
const ink = '#272a24';
const muted = '#777b72';
const paper = '#f7f7f2';
const fallbackImage = 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85';

export default function HomeScreen() {
  const [tab, setTab] = useState<Tab>('Explore');
  const [destination, setDestination] = useState('');
  const [guests, setGuests] = useState('2');
  const [listings, setListings] = useState<Listing[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  const loadListings = useCallback(async (city?: string, guestCount = 2) => {
    if (!API_URL) {
      setError('Conecta la API configurando EXPO_PUBLIC_API_URL para cargar alojamientos.');
      setSearched(true);
      return;
    }
    setLoading(true);
    setError('');
    try {
      const params = new URLSearchParams();
      if (city?.trim()) params.set('city', city.trim());
      if (Number.isInteger(guestCount) && guestCount > 0) params.set('guests', String(Math.min(guestCount, 30)));
      params.set('limit', '12');
      const response = await fetch(`${API_URL}/v1/listings?${params.toString()}`);
      if (!response.ok) throw new Error('No pudimos cargar los alojamientos. Intenta de nuevo.');
      const result = (await response.json()) as { data?: Listing[] };
      setListings(Array.isArray(result.data) ? result.data : []);
      setSearched(true);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Ocurrió un error inesperado.');
      setSearched(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  const visibleListings = useMemo(
    () => tab === 'Wishlist' ? listings.filter((item) => saved.includes(item.id)) : listings,
    [listings, saved, tab],
  );

  const toggleSaved = (id: string) => {
    setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  };

  const formatPrice = (amount: string | number, currency: string) => {
    const numeric = Number(amount);
    if (!Number.isFinite(numeric)) return 'Precio no disponible';
    try {
      return new Intl.NumberFormat('es-MX', { style: 'currency', currency, maximumFractionDigits: 0 }).format(numeric);
    } catch {
      return `${numeric.toLocaleString('es-MX')} ${currency}`;
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.header}>
        <Pressable accessibilityRole="button" accessibilityLabel="Ir a explorar" onPress={() => setTab('Explore')}>
          <Text style={styles.logo}>homly<Text style={styles.logoDot}>.</Text></Text>
        </Pressable>
        <Pressable style={styles.avatarButton} onPress={() => setTab('Profile')} accessibilityRole="button">
          <Text style={styles.avatarText}>☰</Text>
        </Pressable>
      </View>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {tab === 'Explore' || tab === 'Wishlist' ? (
          <>
            <Text style={styles.eyebrow}>{tab === 'Explore' ? 'VIAJAR, A TU MANERA' : 'TUS LUGARES GUARDADOS'}</Text>
            <Text style={styles.heroTitle}>{tab === 'Explore' ? <>Encuentra un lugar<Text style={styles.heroItalic}> para sentirte ahí.</Text></> : 'Tu próxima escapada.'}</Text>
            <Text style={styles.intro}>Alojamientos con personalidad y lugares que hacen que cada viaje se sienta tuyo.</Text>

            {tab === 'Explore' && (
              <View style={styles.searchCard}>
                <Text style={styles.fieldLabel}>DESTINO</Text>
                <TextInput
                  value={destination}
                  onChangeText={setDestination}
                  placeholder="¿A dónde quieres ir?"
                  placeholderTextColor="#96998f"
                  returnKeyType="search"
                  onSubmitEditing={() => void loadListings(destination, Number.parseInt(guests, 10) || 2)}
                  style={styles.input}
                  accessibilityLabel="Destino"
                />
                <View style={styles.separator} />
                <Text style={styles.fieldLabel}>HUÉSPEDES</Text>
                <TextInput
                  value={guests}
                  onChangeText={(value) => setGuests(value.replace(/[^0-9]/g, '').slice(0, 2))}
                  placeholder="2 huéspedes"
                  placeholderTextColor="#96998f"
                  keyboardType="number-pad"
                  style={styles.input}
                  accessibilityLabel="Número de huéspedes"
                />
                <Pressable style={styles.searchButton} onPress={() => void loadListings(destination, Number.parseInt(guests, 10) || 2)} disabled={loading}>
                  <Text style={styles.searchButtonText}>{loading ? 'Buscando…' : 'Explorar alojamientos  ↗'}</Text>
                </Pressable>
              </View>
            )}

            <View style={styles.sectionHeader}>
              <View>
                <Text style={styles.sectionEyebrow}>{tab === 'Wishlist' ? 'COLECCIÓN PERSONAL' : 'DESCUBRE HOMLY'}</Text>
                <Text style={styles.sectionTitle}>{tab === 'Wishlist' ? 'Guardados' : 'Lugares para descubrir'}</Text>
              </View>
              {tab === 'Explore' && <Text style={styles.count}>{listings.length ? `${listings.length} lugares` : ''}</Text>}
            </View>

            {loading && listings.length === 0 ? (
              <View style={styles.state}><ActivityIndicator color={olive} /><Text style={styles.stateText}>Buscando lugares…</Text></View>
            ) : error ? (
              <View style={styles.state}><Text style={styles.stateTitle}>Aún no podemos mostrar alojamientos</Text><Text style={styles.stateText}>{error}</Text><Pressable onPress={() => void loadListings(destination, Number.parseInt(guests, 10) || 2)}><Text style={styles.retry}>Intentar de nuevo ↗</Text></Pressable></View>
            ) : visibleListings.length === 0 ? (
              <View style={styles.state}><Text style={styles.stateTitle}>{tab === 'Wishlist' ? 'Todavía no guardas lugares' : searched ? 'No encontramos alojamientos' : 'Preparando tu búsqueda'}</Text><Text style={styles.stateText}>{tab === 'Wishlist' ? 'Toca el corazón de un alojamiento para guardarlo aquí.' : 'Prueba con otro destino o vuelve más tarde. Estamos preparando nuevas estancias.'}</Text></View>
            ) : visibleListings.map((listing) => (
              <View key={listing.id} style={styles.listingCard}>
                <ImageBackground
                  source={{ uri: listing.photos?.[0]?.processedUrl || listing.photos?.[0]?.originalUrl || fallbackImage }}
                  style={styles.listingImage}
                  imageStyle={styles.listingImageStyle}
                >
                  <Pressable
                    style={styles.saveButton}
                    onPress={() => toggleSaved(listing.id)}
                    accessibilityRole="button"
                    accessibilityLabel={saved.includes(listing.id) ? 'Quitar de guardados' : 'Guardar alojamiento'}
                  >
                    <Text style={styles.saveIcon}>{saved.includes(listing.id) ? '♥' : '♡'}</Text>
                  </Pressable>
                </ImageBackground>
                <View style={styles.listingDetails}>
                  <View style={styles.listingText}>
                    <Text style={styles.listingName} numberOfLines={1}>{listing.title}</Text>
                    <Text style={styles.listingLocation}>{listing.city}, {listing.countryCode}</Text>
                    <Text style={styles.listingCapacity}>{listing.maxGuests} huéspedes</Text>
                  </View>
                  <View style={styles.priceBlock}>
                    <Text style={styles.price}>{formatPrice(listing.nightlyPrice, listing.currency)}</Text>
                    <Text style={styles.perNight}>por noche</Text>
                  </View>
                </View>
              </View>
            ))}
          </>
        ) : (
          <View style={styles.comingSoon}>
            <Text style={styles.eyebrow}>HOMLY / {tab.toUpperCase()}</Text>
            <Text style={styles.heroTitle}>{tab === 'Trips' ? 'Tus viajes, en un solo lugar.' : tab === 'Inbox' ? 'La conversación empieza aquí.' : 'Todo sobre ti.'}</Text>
            <Text style={styles.intro}>{tab === 'Trips' ? 'Aquí encontrarás tus reservaciones, planes y próximos destinos.' : tab === 'Inbox' ? 'Tus mensajes con anfitriones estarán organizados aquí.' : 'Tu perfil, preferencias y configuración estarán aquí.'}</Text>
            <Text style={styles.comingSoonNote}>Estamos construyendo esta experiencia.</Text>
          </View>
        )}
      </ScrollView>

      <View style={styles.tabBar}>
        {(['Explore', 'Wishlist', 'Trips', 'Inbox', 'Profile'] as Tab[]).map((item) => (
          <Pressable key={item} onPress={() => setTab(item)} style={styles.tabItem} accessibilityRole="button" accessibilityState={{ selected: tab === item }}>
            <Text style={[styles.tabIcon, tab === item && styles.tabActive]}>{({ Explore: '⌕', Wishlist: '♡', Trips: '▤', Inbox: '□', Profile: '○' })[item]}</Text>
            <Text style={[styles.tabLabel, tab === item && styles.tabActive]}>{item === 'Explore' ? 'Explorar' : item === 'Wishlist' ? 'Guardados' : item === 'Trips' ? 'Viajes' : item === 'Inbox' ? 'Mensajes' : 'Perfil'}</Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: paper },
  header: { height: 58, paddingHorizontal: 23, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#ecece5' },
  logo: { fontSize: 28, fontWeight: '700', letterSpacing: -2, color: ink },
  logoDot: { color: olive },
  avatarButton: { width: 36, height: 36, borderRadius: 18, borderWidth: 1, borderColor: '#dedfd6', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  avatarText: { fontSize: 15, color: ink },
  content: { paddingHorizontal: 23, paddingTop: 31, paddingBottom: 36 },
  eyebrow: { fontSize: 9, letterSpacing: 2, color: olive, fontWeight: '700' },
  heroTitle: { marginTop: 17, fontSize: 39, lineHeight: 43, color: ink, fontFamily: 'Georgia' },
  heroItalic: { color: olive, fontStyle: 'italic' },
  intro: { marginTop: 13, maxWidth: 320, fontSize: 14, lineHeight: 22, color: muted },
  searchCard: { marginTop: 25, padding: 17, backgroundColor: '#fff', borderWidth: 1, borderColor: '#e7e8df', borderRadius: 5 },
  fieldLabel: { color: olive, fontSize: 9, letterSpacing: 1.5, fontWeight: '700' },
  input: { paddingVertical: 10, fontSize: 14, color: ink },
  separator: { height: 1, backgroundColor: '#e8e9e1', marginVertical: 8 },
  searchButton: { backgroundColor: olive, paddingVertical: 15, alignItems: 'center', borderRadius: 3, marginTop: 9 },
  searchButtonText: { color: '#fff', fontSize: 12, fontWeight: '600' },
  sectionHeader: { marginTop: 34, marginBottom: 15, flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'space-between' },
  sectionEyebrow: { fontSize: 9, letterSpacing: 1.5, color: olive, fontWeight: '700' },
  sectionTitle: { marginTop: 7, fontSize: 22, color: ink, fontFamily: 'Georgia' },
  count: { color: muted, fontSize: 10, paddingBottom: 3 },
  listingCard: { marginBottom: 24 },
  listingImage: { height: 230, justifyContent: 'flex-start', alignItems: 'flex-end', padding: 12 },
  listingImageStyle: { borderRadius: 4, backgroundColor: '#e6e7df' },
  saveButton: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
  saveIcon: { fontSize: 20, color: '#33372f' },
  listingDetails: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 12 },
  listingText: { flex: 1, paddingRight: 12 },
  listingName: { color: ink, fontSize: 17, fontFamily: 'Georgia' },
  listingLocation: { color: muted, fontSize: 11, marginTop: 5 },
  listingCapacity: { color: muted, fontSize: 10, marginTop: 5 },
  priceBlock: { alignItems: 'flex-end', paddingTop: 2 },
  price: { color: ink, fontSize: 14, fontWeight: '700' },
  perNight: { color: muted, fontSize: 10, marginTop: 3 },
  state: { minHeight: 150, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 20 },
  stateTitle: { color: ink, fontSize: 18, fontFamily: 'Georgia', textAlign: 'center' },
  stateText: { color: muted, fontSize: 12, lineHeight: 19, textAlign: 'center', marginTop: 9 },
  retry: { color: olive, fontSize: 12, fontWeight: '700', marginTop: 14 },
  comingSoon: { paddingTop: 65, minHeight: 430 },
  comingSoonNote: { marginTop: 28, color: olive, fontSize: 11, letterSpacing: 0.5 },
  tabBar: { height: 66, paddingBottom: 5, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#e9eae3', flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center' },
  tabItem: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3 },
  tabIcon: { fontSize: 21, color: '#898d83' },
  tabLabel: { fontSize: 9, color: '#898d83' },
  tabActive: { color: olive, fontWeight: '700' },
});
