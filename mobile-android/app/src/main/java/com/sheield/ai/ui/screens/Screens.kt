package com.sheield.ai.ui.screens

import androidx.compose.animation.*
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sheield.ai.ui.theme.*

// Navigation Destinations
object Destinations {
    const val SPLASH = "splash"
    const val ONBOARDING = "onboarding"
    const val LOGIN = "login"
    const val DASHBOARD = "dashboard"
    const val SAFE_ROUTE = "safe_route"
    const val GUARDIAN = "guardian"
    const val SAFETY_MAP = "safety_map"
    const val ALERTS = "alerts"
    const val INTELLIGENCE = "intelligence"
    const val RIDE_VERIFICATION = "ride_verification"
    const val SILENT_SOS = "silent_sos"
    const val EMERGENCY_SOS = "emergency_sos"
    const val ZONE_FINDER = "zone_finder"
    const val INCIDENT_REPORTING = "incident_reporting"
    const val VOICE_ASSISTANT = "voice_assistant"
    const val COMMUNITY = "community"
    const val NOTIFICATIONS = "notifications"
    const val PROFILE = "profile"
    const val SETTINGS = "settings"
}

// 1. Splash Screen
@Composable
fun SplashScreen(onNavigate: () -> Unit) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(WarmIvory, AccentBlush.copy(alpha = 0.35f), WarmIvory))),
        contentAlignment = Alignment.Center
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Box(
                modifier = Modifier
                    .size(110.dp)
                    .background(GlassBackground, CircleShape)
                    .border(1.5.dp, GlassBorder, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Default.Shield,
                    contentDescription = "Shield logo",
                    tint = PrimaryPlum,
                    modifier = Modifier.size(64.dp)
                )
            }
            Spacer(modifier = Modifier.height(24.dp))
            Text("SHEield AI", fontSize = 32.sp, fontWeight = FontWeight.Bold, color = PrimaryPlum)
            Spacer(modifier = Modifier.height(6.dp))
            Text("Your Safety, Our Priority", fontSize = 14.sp, color = TextMuted)
            Spacer(modifier = Modifier.height(24.dp))
            CircularProgressIndicator(color = SecondaryCoral, modifier = Modifier.size(28.dp), strokeWidth = 3.dp)
        }
        LaunchedEffect(Unit) {
            kotlinx.coroutines.delay(2200)
            onNavigate()
        }
    }
}

// 2. Onboarding Screen
@Composable
fun OnboardingScreen(onNavigate: () -> Unit) {
    var step by remember { mutableStateOf(1) }
    val topics = listOf(
        Triple("AI-Powered Protection", "Intelligent safety algorithms keep you secure in every step of your journey.", Icons.Default.Shield),
        Triple("Smart Safe Routes", "Calculates navigation routes based on crowd density, lighting, and historical crime logs.", Icons.Default.Navigation),
        Triple("Instant Emergency SOS", "One-tap silent SOS alerts send live GPS coordinates and continuous audio stream to contacts.", Icons.Default.Warning)
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Row(
            modifier = Modifier.fillMaxWidth().padding(top = 12.dp),
            horizontalArrangement = Arrangement.SpaceBetween,
            verticalAlignment = Alignment.CenterVertically
        ) {
            TextButton(onClick = onNavigate) { Text("Skip", color = TextMuted, fontSize = 14.sp) }
            Text("Step $step of 3", color = PrimaryPlum, fontWeight = FontWeight.Bold, fontSize = 14.sp)
        }

        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.weight(1f),
            verticalArrangement = Arrangement.Center
        ) {
            Box(
                modifier = Modifier
                    .size(190.dp)
                    .background(GlassBackground, RoundedCornerShape(36.dp))
                    .border(1.5.dp, GlassBorder, RoundedCornerShape(36.dp)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = topics[step - 1].third,
                    contentDescription = "Illustration",
                    tint = PrimaryPlum,
                    modifier = Modifier.size(88.dp)
                )
            }
            Spacer(modifier = Modifier.height(32.dp))
            Text(
                text = topics[step - 1].first,
                fontSize = 26.sp,
                fontWeight = FontWeight.Bold,
                color = TextDark,
                textAlign = TextAlign.Center
            )
            Spacer(modifier = Modifier.height(12.dp))
            Text(
                text = topics[step - 1].second,
                fontSize = 15.sp,
                color = TextMuted,
                textAlign = TextAlign.Center,
                modifier = Modifier.padding(horizontal = 20.dp),
                lineHeight = 22.sp
            )
        }

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            if (step > 1) {
                OutlinedButton(
                    onClick = { step-- },
                    shape = RoundedCornerShape(24.dp),
                    modifier = Modifier.weight(1f).height(50.dp)
                ) {
                    Text("Back", color = PrimaryPlum)
                }
            }
            Button(
                onClick = {
                    if (step < 3) step++ else onNavigate()
                },
                colors = ButtonDefaults.buttonColors(containerColor = PrimaryPlum),
                shape = RoundedCornerShape(24.dp),
                modifier = Modifier.weight(2f).height(50.dp)
            ) {
                Text(if (step == 3) "Get Started" else "Next", color = Color.White, fontWeight = FontWeight.Bold)
            }
        }
    }
}

// 3. Login Screen
@Composable
fun LoginScreen(onLoginSuccess: () -> Unit) {
    var email by remember { mutableStateOf("ananya@gmail.com") }
    var password by remember { mutableStateOf("••••••••") }
    var showPassword by remember { mutableStateOf(false) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .size(72.dp)
                .background(GlassBackground, CircleShape)
                .border(1.dp, GlassBorder, CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Icon(Icons.Default.Shield, contentDescription = "", tint = PrimaryPlum, modifier = Modifier.size(40.dp))
        }

        Spacer(modifier = Modifier.height(16.dp))
        Text("Welcome Back ❤️", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = TextDark)
        Text("Login to continue your safe journey", fontSize = 14.sp, color = TextMuted)
        Spacer(modifier = Modifier.height(28.dp))

        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("Email or Phone Number") },
            leadingIcon = { Icon(Icons.Default.Email, contentDescription = "", tint = TextMuted) },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = PrimaryPlum, unfocusedBorderColor = GlassBorder, focusedContainerColor = CardWhite, unfocusedContainerColor = CardWhite)
        )
        Spacer(modifier = Modifier.height(14.dp))

        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("Password") },
            leadingIcon = { Icon(Icons.Default.Lock, contentDescription = "", tint = TextMuted) },
            trailingIcon = {
                IconButton(onClick = { showPassword = !showPassword }) {
                    Icon(imageVector = if (showPassword) Icons.Default.VisibilityOff else Icons.Default.Visibility, contentDescription = "", tint = TextMuted)
                }
            },
            visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            colors = OutlinedTextFieldDefaults.colors(focusedBorderColor = PrimaryPlum, unfocusedBorderColor = GlassBorder, focusedContainerColor = CardWhite, unfocusedContainerColor = CardWhite)
        )
        Spacer(modifier = Modifier.height(24.dp))

        Button(
            onClick = onLoginSuccess,
            colors = ButtonDefaults.buttonColors(containerColor = PrimaryPlum),
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth().height(52.dp)
        ) {
            Text("Log In", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Color.White)
        }

        Spacer(modifier = Modifier.height(16.dp))
        TextButton(onClick = {}) {
            Text("Fingerprint Login &bull; Forgot Password?", color = TextMuted, fontSize = 13.sp)
        }
    }
}

// 4. Mobile Dashboard Screen (Redesigned)
@Composable
fun DashboardScreen(onNavigate: (String) -> Unit) {
    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(
                modifier = Modifier.fillMaxWidth(),
                horizontalArrangement = Arrangement.SpaceBetween,
                verticalAlignment = Alignment.CenterVertically
            ) {
                Column {
                    Text("Hello, Ananya 👋", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark)
                    Text("Stay safe, stay strong!", fontSize = 13.sp, color = TextMuted)
                }
                Box(
                    modifier = Modifier
                        .size(46.dp)
                        .background(PrimaryPlum, CircleShape)
                        .clickable { onNavigate(Destinations.PROFILE) },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.Person, contentDescription = "Profile", tint = Color.White)
                }
            }
        }

        // Circular Gauge AI Safety Score Card
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(26.dp),
                colors = CardDefaults.cardColors(containerColor = CardWhite),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Row(
                    modifier = Modifier.padding(20.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Column {
                        Text("AI Safety Score", fontSize = 13.sp, fontWeight = FontWeight.Bold, color = TextMuted)
                        Row(verticalAlignment = Alignment.Bottom) {
                            Text("92", fontSize = 32.sp, fontWeight = FontWeight.Black, color = TextDark)
                            Text("/100", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextMuted)
                        }
                        Spacer(modifier = Modifier.height(4.dp))
                        Text("Excellent Safety Rating", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = SafetyGreen)
                    }

                    Box(
                        modifier = Modifier
                            .size(70.dp)
                            .background(AccentBlush.copy(alpha = 0.3f), CircleShape)
                            .border(4.dp, PrimaryPlum, CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Icon(Icons.Default.Shield, contentDescription = "", tint = PrimaryPlum, modifier = Modifier.size(36.dp))
                    }
                }
            }
        }

        // Quick Actions 4-Tile Grid
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Text("Quick Actions", fontSize = 15.sp, fontWeight = FontWeight.Bold, color = TextDark)

                val actions = listOf(
                    Triple(Destinations.EMERGENCY_SOS, "SOS", Icons.Default.Warning),
                    Triple(Destinations.SAFE_ROUTE, "Safe Route", Icons.Default.Navigation),
                    Triple(Destinations.GUARDIAN, "Journey Guardian", Icons.Default.Security),
                    Triple(Destinations.RIDE_VERIFICATION, "Ride Verify", Icons.Default.DirectionsCar)
                )

                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    for (action in actions) {
                        Card(
                            modifier = Modifier
                                .weight(1f)
                                .clickable { onNavigate(action.first) },
                            shape = RoundedCornerShape(20.dp),
                            colors = CardDefaults.cardColors(containerColor = CardWhite),
                            elevation = CardDefaults.cardElevation(defaultElevation = 1.dp)
                        ) {
                            Column(modifier = Modifier.padding(14.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                Icon(action.third, contentDescription = "", tint = PrimaryPlum, modifier = Modifier.size(28.dp))
                                Spacer(modifier = Modifier.height(6.dp))
                                Text(action.second, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = TextDark, textAlign = TextAlign.Center)
                            }
                        }
                    }
                }
            }
        }

        // Live Location Card
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = CardWhite)
            ) {
                Column(modifier = Modifier.padding(16.dp)) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                        Text("Live Location: Kolkata, India", fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextDark)
                        Text("28°C Haze", fontSize = 12.sp, color = TextMuted)
                    }
                    Spacer(modifier = Modifier.height(10.dp))
                    Box(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(100.dp)
                            .background(SecondaryCoral.copy(alpha = 0.15f), RoundedCornerShape(16.dp))
                            .clickable { onNavigate(Destinations.ZONE_FINDER) },
                        contentAlignment = Alignment.Center
                    ) {
                        Text("View Interactive Safe Map", fontSize = 12.sp, fontWeight = FontWeight.Bold, color = PrimaryPlum)
                    }
                }
            }
        }
    }
}

// 5. AI Safe Route Screen
@Composable
fun SafeRouteScreen(onBack: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = "", tint = PrimaryPlum) }
            Text("AI Safe Route", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark)
        }
        OutlinedTextField(value = "Current Location", onValueChange = {}, label = { Text("From") }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(16.dp), enabled = false)
        OutlinedTextField(value = "Howrah Railway Station", onValueChange = {}, label = { Text("To") }, modifier = Modifier.fillMaxWidth(), shape = RoundedCornerShape(16.dp))

        Card(
            modifier = Modifier.fillMaxWidth().weight(1f),
            shape = RoundedCornerShape(26.dp),
            colors = CardDefaults.cardColors(containerColor = CardWhite)
        ) {
            Column(modifier = Modifier.padding(20.dp)) {
                Text("Recommended Route: 23 min (8.4 km)", fontWeight = FontWeight.Bold, fontSize = 16.sp, color = TextDark)
                Text("Safety Score: 92% • Well Lit • Crowded", color = SafetyGreen, fontSize = 13.sp)
            }
        }

        Button(onClick = onBack, colors = ButtonDefaults.buttonColors(containerColor = PrimaryPlum), shape = RoundedCornerShape(24.dp), modifier = Modifier.fillMaxWidth().height(50.dp)) {
            Text("Start Navigation", color = Color.White, fontWeight = FontWeight.Bold)
        }
    }
}

// 6. Journey Guardian Screen
@Composable
fun GuardianScreen(onBack: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Row(modifier = Modifier.fillMaxWidth(), verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = "", tint = PrimaryPlum) }
            Text("Live Tracking", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark)
        }

        Box(
            modifier = Modifier
                .size(180.dp)
                .background(AccentBlush.copy(alpha = 0.35f), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Icon(Icons.Default.Security, contentDescription = "", tint = PrimaryPlum, modifier = Modifier.size(90.dp))
        }

        Text("Sharing live path with Mom, Riya", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = TextDark)

        Button(onClick = onBack, colors = ButtonDefaults.buttonColors(containerColor = SecondaryCoral), shape = RoundedCornerShape(24.dp), modifier = Modifier.fillMaxWidth().height(50.dp)) {
            Text("Stop Sharing Journey", color = Color.White, fontWeight = FontWeight.Bold)
        }
    }
}

// 7. Ride Verification Screen
@Composable
fun RideVerificationScreen(onBack: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(16.dp),
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Row(verticalAlignment = Alignment.CenterVertically) {
            IconButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, contentDescription = "", tint = PrimaryPlum) }
            Text("Ride Verification", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark)
        }

        Card(shape = RoundedCornerShape(24.dp), colors = CardDefaults.cardColors(containerColor = CardWhite), modifier = Modifier.fillMaxWidth()) {
            Column(modifier = Modifier.padding(16.dp)) {
                Text("WB 01 AB 1234 • White Maruti Dzire", fontWeight = FontWeight.Bold, color = TextDark)
                Text("Driver: Rajesh Kumar • Rating: 4.8 ★", color = TextMuted, fontSize = 12.sp)
            }
        }

        Button(onClick = onBack, colors = ButtonDefaults.buttonColors(containerColor = PrimaryPlum), shape = RoundedCornerShape(24.dp), modifier = Modifier.fillMaxWidth().height(50.dp)) {
            Text("Share Ride Details", color = Color.White, fontWeight = FontWeight.Bold)
        }
    }
}

// 8. Silent SOS Screen
@Composable
fun SilentSosScreen(onBack: () -> Unit) {
    Column(modifier = Modifier.fillMaxSize().background(WarmIvory).padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Text("Silent SOS Configuration", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark)
        Spacer(modifier = Modifier.height(20.dp))
        Button(onClick = onBack, colors = ButtonDefaults.buttonColors(containerColor = SecondaryCoral), shape = RoundedCornerShape(24.dp), modifier = Modifier.fillMaxWidth()) {
            Text("Trigger Emergency Alert")
        }
    }
}

// 9. Emergency SOS Screen
@Composable
fun EmergencySosScreen() {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(SecondaryCoral)
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Text("SOS EMERGENCY ACTIVE", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
        Box(modifier = Modifier.size(160.dp).background(Color.White.copy(alpha = 0.25f), CircleShape), contentAlignment = Alignment.Center) {
            Text("SOS", color = Color.White, fontSize = 48.sp, fontWeight = FontWeight.Bold)
        }
        Button(onClick = {}, colors = ButtonDefaults.buttonColors(containerColor = Color.White), shape = RoundedCornerShape(24.dp), modifier = Modifier.fillMaxWidth()) {
            Text("Cancel Broadcast", color = SecondaryCoral, fontWeight = FontWeight.Bold)
        }
    }
}

// 10. Safe Zone Finder Screen
@Composable
fun ZoneFinderScreen(onBack: () -> Unit) {
    Column(modifier = Modifier.fillMaxSize().background(WarmIvory).padding(16.dp)) {
        Text("Safe Zones Map", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark)
    }
}

// 11. Incident Reporting Screen
@Composable
fun IncidentReportingScreen(onBack: () -> Unit) {
    Column(modifier = Modifier.fillMaxSize().background(WarmIvory).padding(16.dp)) {
        Text("Report Incident", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark)
    }
}

// 12. Voice Assistant Screen
@Composable
fun VoiceAssistantScreen(onBack: () -> Unit) {
    Column(modifier = Modifier.fillMaxSize().background(WarmIvory).padding(24.dp)) {
        Text("Voice Assistant", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark)
    }
}

// 13. Community Safety Screen
@Composable
fun CommunityScreen() {
    Column(modifier = Modifier.fillMaxSize().background(WarmIvory).padding(16.dp)) {
        Text("Community Safety", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark)
    }
}

// 14. Notifications Screen
@Composable
fun NotificationsScreen() {
    Column(modifier = Modifier.fillMaxSize().background(WarmIvory).padding(16.dp)) {
        Text("Notifications", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark)
    }
}

// 15. Profile Screen
@Composable
fun ProfileScreen(onLogout: () -> Unit) {
    Column(modifier = Modifier.fillMaxSize().background(WarmIvory).padding(24.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        Text("Ananya Sharma", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark)
        Text("Premium Member 👑", fontSize = 13.sp, color = TextMuted)
        Spacer(modifier = Modifier.weight(1f))
        Button(onClick = onLogout, colors = ButtonDefaults.buttonColors(containerColor = SecondaryCoral), shape = RoundedCornerShape(24.dp), modifier = Modifier.fillMaxWidth()) {
            Text("Log Out", color = Color.White, fontWeight = FontWeight.Bold)
        }
    }
}

// 16. Settings Screen
@Composable
fun SettingsScreen() {
    Column(modifier = Modifier.fillMaxSize().background(WarmIvory).padding(16.dp)) {
        Text("Settings", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark)
    }
}

@Composable fun SafetyMapScreen() { ZoneFinderScreen(onBack = {}) }
@Composable fun LiveAlertsScreen() { NotificationsScreen() }
@Composable fun IntelligenceScreen() { ZoneFinderScreen(onBack = {}) }
