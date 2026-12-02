package com.roben.homly

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

private val Olive = Color(0xFF747D63)
private val Ink = Color(0xFF272A24)
private val Paper = Color(0xFFF7F7F2)

data class Listing(val id: String, val title: String, val city: String, val countryCode: String, val price: String, val currency: String, val guests: Int)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { HomlyApp(BuildConfig.API_BASE_URL) }
    }
}

@Composable
private fun HomlyApp(apiBaseUrl: String) {
    var destination by remember { mutableStateOf("") }
    var listings by remember { mutableStateOf(emptyList<Listing>()) }
    var loading by remember { mutableStateOf(false) }
    var errorMessage by remember { mutableStateOf<String?>(null) }
    var selectedTab by remember { mutableStateOf("Explorar") }
    val scope = rememberCoroutineScope()

    suspend fun loadListings(city: String) {
        loading = true
        errorMessage = null
        try {
            listings = withContext(Dispatchers.IO) {
                val query = if (city.isBlank()) "" else "?city=" + java.net.URLEncoder.encode(city.trim(), "UTF-8")
                val connection = URL(apiBaseUrl.trimEnd('/') + "/v1/listings" + query).openConnection() as HttpURLConnection
                try {
                    connection.connectTimeout = 10_000
                    connection.readTimeout = 10_000
                    connection.requestMethod = "GET"
                    val statusCode = connection.responseCode
                    if (statusCode !in 200..299) {
                        val message = connection.errorStream?.bufferedReader()?.use { it.readText() }
                        throw IllegalStateException(message?.take(180) ?: "La API respondió con el código $statusCode.")
                    }
                    val body = connection.inputStream.bufferedReader().use { it.readText() }
                    val data = JSONObject(body).optJSONArray("data") ?: return@withContext emptyList()
                    (0 until data.length()).map { index ->
                        val item = data.getJSONObject(index)
                        Listing(
                            id = item.optString("id"),
                            title = item.optString("title", "Alojamiento"),
                            city = item.optString("city"),
                            countryCode = item.optString("countryCode"),
                            price = item.optString("nightlyPrice"),
                            currency = item.optString("currency", "MXN"),
                            guests = item.optInt("maxGuests")
                        )
                    }
                } finally { connection.disconnect() }
            }
        } catch (cause: Exception) {
            errorMessage = cause.message ?: "Ocurrió un error inesperado."
        } finally { loading = false }
    }

    LaunchedEffect(apiBaseUrl) { loadListings("") }

    MaterialTheme(colorScheme = lightColorScheme(primary = Olive, background = Paper, surface = Color.White)) {
        Scaffold(
            containerColor = Paper,
            bottomBar = {
                NavigationBar(containerColor = Color.White) {
                    listOf("Explorar", "Guardados", "Viajes", "Mensajes", "Perfil").forEach { tab ->
                        NavigationBarItem(
                            selected = selectedTab == tab,
                            onClick = { selectedTab = tab },
                            icon = { Text(when (tab) { "Explorar" -> "⌕"; "Guardados" -> "♡"; "Viajes" -> "▤"; "Mensajes" -> "□"; else -> "○" }) },
                            label = { Text(tab, fontSize = 10.sp) }
                        )
                    }
                }
            }
        ) { padding ->
            Column(Modifier.fillMaxSize().padding(padding)) {
                Row(Modifier.fillMaxWidth().padding(horizontal = 22.dp, vertical = 14.dp), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = Alignment.CenterVertically) {
                    Text("homly.", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = Ink, letterSpacing = (-1.5).sp)
                    Text("☰", color = Ink, fontSize = 20.sp)
                }
                LazyColumn(Modifier.fillMaxSize(), contentPadding = PaddingValues(horizontal = 22.dp, vertical = 22.dp)) {
                    item {
                        Text(if (selectedTab == "Explorar") "V I A J A R,  A  T U  M A N E R A" else "H O M L Y  /  $selectedTab".uppercase(), color = Olive, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                        Spacer(Modifier.height(14.dp))
                        Text(if (selectedTab == "Explorar") "Encuentra un lugar\npara sentirte ahí." else "Tu próxima experiencia.", color = Ink, fontSize = 35.sp, lineHeight = 40.sp, fontFamily = FontFamily.Serif)
                        Spacer(Modifier.height(10.dp))
                        Text("Alojamientos con personalidad y lugares que hacen que cada viaje se sienta tuyo.", color = Color(0xFF777B72), fontSize = 14.sp, lineHeight = 21.sp)
                        Spacer(Modifier.height(22.dp))
                        OutlinedTextField(value = destination, onValueChange = { destination = it }, label = { Text("¿A dónde quieres ir?") }, modifier = Modifier.fillMaxWidth(), singleLine = true)
                        Spacer(Modifier.height(10.dp))
                        Button(onClick = { scope.launch { loadListings(destination) } }, modifier = Modifier.fillMaxWidth(), colors = ButtonDefaults.buttonColors(containerColor = Olive), shape = RoundedCornerShape(4.dp), enabled = !loading) {
                            Text(if (loading) "Buscando…" else "Explorar alojamientos  ↗", color = Color.White)
                        }
                        Spacer(Modifier.height(28.dp))
                        Text("LUGARES PARA DESCUBRIR", color = Olive, fontSize = 10.sp, fontWeight = FontWeight.Bold, letterSpacing = 1.5.sp)
                        Spacer(Modifier.height(8.dp))
                    }
                    if (loading) item { CircularProgressIndicator(color = Olive) }
                    errorMessage?.let { message -> item { Text(message, color = Color(0xFF9B3939), modifier = Modifier.padding(vertical = 12.dp)) } }
                    items(listings, key = { it.id }) { listing ->
                        Card(Modifier.fillMaxWidth().padding(vertical = 8.dp), colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(8.dp)) {
                            Column(Modifier.padding(18.dp)) {
                                Text(listing.title, color = Ink, fontSize = 18.sp, fontWeight = FontWeight.SemiBold)
                                Text("${listing.city}, ${listing.countryCode} · ${listing.guests} huéspedes", color = Color.Gray, fontSize = 12.sp)
                                Spacer(Modifier.height(10.dp))
                                Text("${listing.price} ${listing.currency} / noche", color = Ink, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                    if (!loading && errorMessage == null && listings.isEmpty()) item { Text("Todavía no hay alojamientos verificados para mostrar.", color = Color.Gray, modifier = Modifier.padding(vertical = 20.dp)) }
                }
            }
        }
    }
}