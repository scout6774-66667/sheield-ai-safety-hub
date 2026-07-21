package com.sheield.ai.ui.screens

import androidx.compose.animation.*
import androidx.compose.foundation.background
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
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.sheield.ai.ui.theme.*

// Nav destinations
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
}

// 1. Splash Screen
@Composable
fun SplashScreen(onNavigate: () -> Unit) {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(WarmIvory, SecondaryLavender))),
        contentAlignment = Alignment.Center
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Box(
                modifier = Modifier
                    .size(100.dp)
                    .background(Color.White, CircleShape),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = Icons.Default.Shield,
                    contentDescription = "Shield logo",
                    tint = PrimaryPurple,
                    modifier = Modifier.size(60.dp)
                )
            }
            Spacer(modifier = Modifier.height(20.dp))
            Text("SHEield AI", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = TextDark)
            Text("Your Safety, Our Priority", fontSize = 14.sp, color = TextMuted)
        }
        LaunchedEffect(Unit) {
            kotlinx.coroutines.delay(2000)
            onNavigate()
        }
    }
}

// 2. Onboarding Screen
@Composable
fun OnboardingScreen(onNavigate: () -> Unit) {
    var step by remember { mutableStateOf(1) }
    val topics = listOf(
        "AI Protection" to "Real-time artificial intelligence safety monitoring keeping you secure.",
        "Safe Routes" to "Calculates navigation routes based on crowd density and lighting.",
        "Emergency SOS" to "Pulsing red interface to instantly notify guardians.",
        "Community Safety" to "Share safety logs and discuss warnings in local circles."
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
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            TextButton(onClick = onNavigate) { Text("Skip", color = TextMuted) }
            Text("Step $step of 4", color = TextDark)
        }

        Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.weight(1f), verticalArrangement = Arrangement.Center) {
            Box(
                modifier = Modifier
                    .size(180.dp)
                    .background(Color.White.copy(alpha = 0.6f), RoundedCornerShape(32.dp)),
                contentAlignment = Alignment.Center
            ) {
                Icon(
                    imageVector = when (step) {
                        1 -> Icons.Default.Face
                        2 -> Icons.Default.Map
                        3 -> Icons.Default.Warning
                        else -> Icons.Default.Share
                    },
                    contentDescription = "Illustration",
                    tint = PrimaryPurple,
                    modifier = Modifier.size(80.dp)
                )
            }
            Spacer(modifier = Modifier.height(30.dp))
            Text(
                text = topics[step - 1].first,
                fontSize = 24.sp,
                fontWeight = FontWeight.Bold,
                color = TextDark,
                textAlign = TextAlign.Center
            )
            Spacer(modifier = Modifier.height(10.dp))
            Text(
                text = topics[step - 1].second,
                fontSize = 15.sp,
                color = TextMuted,
                textAlign = TextAlign.Center,
                modifier = Modifier.padding(horizontal = 16.dp)
            )
        }

        Button(
            onClick = {
                if (step < 4) step++ else onNavigate()
            },
            colors = ButtonDefaults.buttonColors(containerColor = PrimaryPurple),
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text(if (step == 4) "Get Started" else "Next")
        }
    }
}

// 3. Login Screen
@Composable
fun LoginScreen(onLoginSuccess: () -> Unit) {
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(24.dp),
        verticalArrangement = Arrangement.Center,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text("Welcome Back", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = TextDark)
        Spacer(modifier = Modifier.height(30.dp))

        OutlinedTextField(
            value = email,
            onValueChange = { email = it },
            label = { Text("Email Address") },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp)
        )
        Spacer(modifier = Modifier.height(15.dp))

        OutlinedTextField(
            value = password,
            onValueChange = { password = it },
            label = { Text("Password") },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp)
        )
        Spacer(modifier = Modifier.height(25.dp))

        Button(
            onClick = onLoginSuccess,
            colors = ButtonDefaults.buttonColors(containerColor = PrimaryPurple),
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth().height(48.dp)
        ) {
            Text("Sign In")
        }

        Spacer(modifier = Modifier.height(15.dp))
        TextButton(onClick = onLoginSuccess) {
            Text("Google Sign In", color = TextMuted)
        }
    }
}

// 4. Home Dashboard Screen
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
                    Text("Good Morning,", fontSize = 14.sp, color = TextMuted)
                    Text("Soham 👋", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextDark)
                }
                Box(
                    modifier = Modifier
                        .size(45.dp)
                        .background(PrimaryPurple, CircleShape)
                        .clickable { onNavigate(Destinations.PROFILE) },
                    contentAlignment = Alignment.Center
                ) {
                    Icon(Icons.Default.Person, contentDescription = "Profile", tint = Color.White)
                }
            }
        }

        // Safety score card
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(28.dp),
                colors = CardDefaults.cardColors(containerColor = CardWhite)
            ) {
                Row(
                    modifier = Modifier.padding(20.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Box(
                        modifier = Modifier
                            .size(70.dp)
                            .background(SecondaryLavender.copy(alpha = 0.5f), CircleShape),
                        contentAlignment = Alignment.Center
                    ) {
                        Text("92", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = PrimaryPurple)
                    }
                    Spacer(modifier = Modifier.width(16.dp))
                    Column {
                        Text("AI Safety Score", fontSize = 16.sp, fontWeight = FontWeight.Bold, color = TextDark)
                        Text("Nearby area status: Highly Secured", fontSize = 12.sp, color = TextMuted)
                    }
                }
            }
        }

        // Grid items
        item {
            Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
                val menuItems = listOf(
                    Triple(Destinations.SAFE_ROUTE, "AI Safe Route", Icons.Default.Navigation),
                    Triple(Destinations.GUARDIAN, "Journey Guardian", Icons.Default.ShieldCheck),
                    Triple(Destinations.RIDE_VERIFICATION, "Ride Verification", Icons.Default.DirectionsCar),
                    Triple(Destinations.ZONE_FINDER, "Safe Zones", Icons.Default.Place),
                    Triple(Destinations.VOICE_ASSISTANT, "Voice Assistant", Icons.Default.Mic),
                    Triple(Destinations.INCIDENT_REPORTING, "Report Incident", Icons.Default.Warning)
                )

                for (i in menuItems.indices step 2) {
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        Card(
                            modifier = Modifier
                                .weight(1f)
                                .clickable { onNavigate(menuItems[i].first) },
                            shape = RoundedCornerShape(20.dp),
                            colors = CardDefaults.cardColors(containerColor = CardWhite)
                        ) {
                            Column(modifier = Modifier.padding(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                Icon(menuItems[i].third, contentDescription = "", tint = PrimaryPurple)
                                Spacer(modifier = Modifier.height(8.dp))
                                Text(menuItems[i].second, fontSize = 12.sp, fontWeight = FontWeight.Medium, color = TextDark)
                            }
                        }
                        if (i + 1 < menuItems.size) {
                            Card(
                                modifier = Modifier
                                    .weight(1f)
                                    .clickable { onNavigate(menuItems[i+1].first) },
                                shape = RoundedCornerShape(20.dp),
                                colors = CardDefaults.cardColors(containerColor = CardWhite)
                            ) {
                                Column(modifier = Modifier.padding(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                                    Icon(menuItems[i+1].third, contentDescription = "", tint = PrimaryPurple)
                                    Spacer(modifier = Modifier.height(8.dp))
                                    Text(menuItems[i+1].second, fontSize = 12.sp, fontWeight = FontWeight.Medium, color = TextDark)
                                }
                            }
                        }
                    }
                }
            }
        }

        // Silent SOS triggering card
        item {
            Card(
                modifier = Modifier
                    .fillMaxWidth()
                    .clickable { onNavigate(Destinations.SILENT_SOS) },
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = AccentCoral)
            ) {
                Column(
                    modifier = Modifier.padding(20.dp),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Text("Trigger Silent SOS", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                    Text("Press power button or shake phone to notify", color = Color.White.copy(alpha = 0.8f), fontSize = 12.sp)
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
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("AI Safe Route", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextDark)
        OutlinedTextField(
            value = "Current Location (Kolkata)",
            onValueChange = {},
            label = { Text("From") },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp),
            enabled = false
        )
        OutlinedTextField(
            value = "",
            onValueChange = {},
            label = { Text("To (Destination)") },
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(16.dp)
        )

        Card(
            modifier = Modifier.fillMaxWidth().weight(1f),
            shape = RoundedCornerShape(28.dp),
            colors = CardDefaults.cardColors(containerColor = CardWhite)
        ) {
            Box(
                modifier = Modifier.fillMaxSize(),
                contentAlignment = Alignment.Center
            ) {
                Text("Map Interface Placeholder", color = TextMuted)
            }
        }

        Button(
            onClick = onBack,
            colors = ButtonDefaults.buttonColors(containerColor = PrimaryPurple),
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Calculate Safest Path")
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
        Text("Journey Guardian", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextDark)

        Box(
            modifier = Modifier
                .size(200.dp)
                .background(SecondaryLavender.copy(alpha = 0.4f), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Icon(Icons.Default.Shield, contentDescription = "", tint = PrimaryPurple, modifier = Modifier.size(100.dp))
        }

        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Text("Active Safety Broadcast", fontSize = 18.sp, fontWeight = FontWeight.Bold, color = TextDark)
            Text("Mom and Riya are tracking your live path", fontSize = 13.sp, color = TextMuted)
        }

        Button(
            onClick = onBack,
            colors = ButtonDefaults.buttonColors(containerColor = AccentCoral),
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("End Active Guardian Tracking")
        }
    }
}

// 7. Safety Map Screen
@Composable
fun SafetyMapScreen() {
    Box(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(16.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Text("Live Safety Map", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextDark)
            Card(
                modifier = Modifier.fillMaxWidth().weight(1f).padding(vertical = 16.dp),
                shape = RoundedCornerShape(28.dp),
                colors = CardDefaults.cardColors(containerColor = CardWhite)
            ) {
                Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                    Text("Interactive safety overlays: police, safe hubs", color = TextMuted)
                }
            }
        }
    }
}

// 8. Live Alerts Screen
@Composable
fun LiveAlertsScreen() {
    val alerts = listOf(
        "Crowd warning: Sector V, Kolkata" to "Risk level: Medium • 5 min ago",
        "Safe Zone Triggered near Park Street" to "Risk level: Low • 15 min ago",
        "Suspicious Activity Logged: Beleghata" to "Risk level: High • 35 min ago"
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("Live Safety Alerts", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextDark)
        LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            items(alerts) { alert ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = CardWhite)
                ) {
                    Row(modifier = Modifier.padding(16.dp), verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Default.Warning, contentDescription = "", tint = AccentCoral)
                        Spacer(modifier = Modifier.width(16.dp))
                        Column {
                            Text(alert.first, fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextDark)
                            Text(alert.second, fontSize = 11.sp, color = TextMuted)
                        }
                    }
                }
            }
        }
    }
}

// 9. AI Safety Intelligence Screen
@Composable
fun IntelligenceScreen() {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("Safety Intelligence", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextDark)

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(28.dp),
            colors = CardDefaults.cardColors(containerColor = CardWhite)
        ) {
            Column(modifier = Modifier.padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Text("AI Risk Evaluation Score", fontSize = 13.sp, color = TextMuted)
                Text("96%", fontSize = 42.sp, fontWeight = FontWeight.Bold, color = PrimaryPurple)
                Text("Highest safety factor logged this week", fontSize = 12.sp, color = TextMuted)
            }
        }

        Card(
            modifier = Modifier.fillMaxWidth().weight(1f),
            shape = RoundedCornerShape(28.dp),
            colors = CardDefaults.cardColors(containerColor = CardWhite)
        ) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text("Weekly Activity Trend Line Graphs", color = TextMuted)
            }
        }
    }
}

// 10. Ride Verification Screen
@Composable
fun RideVerificationScreen(onBack: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(16.dp),
        verticalArrangement = Arrangement.SpaceBetween,
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Text("Ride Verification", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextDark)

        Box(
            modifier = Modifier
                .fillMaxWidth()
                .weight(1f)
                .background(Color.Black, RoundedCornerShape(28.dp)),
            contentAlignment = Alignment.Center
        ) {
            Text("Camera Scanner Frame\nScan License Plate", color = Color.White, textAlign = TextAlign.Center)
        }

        Spacer(modifier = Modifier.height(16.dp))
        Button(
            onClick = onBack,
            colors = ButtonDefaults.buttonColors(containerColor = PrimaryPurple),
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Verify Driver & Plate Info")
        }
    }
}

// 11. Silent SOS Screen
@Composable
fun SilentSosScreen(onBack: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Text("Silent SOS Config", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextDark)

        Card(
            shape = RoundedCornerShape(28.dp),
            colors = CardDefaults.cardColors(containerColor = CardWhite),
            modifier = Modifier.fillMaxWidth().padding(vertical = 24.dp)
        ) {
            Column(modifier = Modifier.padding(20.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                Text("Smartwatch & Gesture Listeners", fontWeight = FontWeight.Bold, color = TextDark)
                Spacer(modifier = Modifier.height(10.dp))
                Text("Shake detection trigger level: Active", color = TextMuted, fontSize = 12.sp)
                Text("Power Button click alert trigger: Active", color = TextMuted, fontSize = 12.sp)
            }
        }

        Button(
            onClick = onBack,
            colors = ButtonDefaults.buttonColors(containerColor = AccentCoral),
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Trigger Emergency Broadcast")
        }
    }
}

// 12. Emergency SOS Screen
@Composable
fun EmergencySosScreen() {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(AccentCoral)
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Text("EMERGENCY BROADCAST ACTIVE", color = Color.White, fontSize = 20.sp, fontWeight = FontWeight.Bold)

        Box(
            modifier = Modifier
                .size(150.dp)
                .background(Color.White.copy(alpha = 0.2f), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Text("SOS", color = Color.White, fontSize = 40.sp, fontWeight = FontWeight.Bold)
        }

        Column(horizontalAlignment = Alignment.CenterHorizontally, verticalArrangement = Arrangement.spacedBy(8.dp)) {
            Text("SMS status: Sent to 3 contacts", color = Color.White)
            Text("Audio recording: Ongoing", color = Color.White)
            Text("GPS tracking sharing: Enabled", color = Color.White)
        }

        Button(
            onClick = {},
            colors = ButtonDefaults.buttonColors(containerColor = Color.White),
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Cancel Broadcast", color = AccentCoral)
        }
    }
}

// 13. Safe Zone Finder Screen
@Composable
fun ZoneFinderScreen(onBack: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("Safe Zone Finder", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextDark)
        Card(
            modifier = Modifier.fillMaxWidth().weight(1f),
            shape = RoundedCornerShape(28.dp),
            colors = CardDefaults.cardColors(containerColor = CardWhite)
        ) {
            Box(modifier = Modifier.fillMaxSize(), contentAlignment = Alignment.Center) {
                Text("Locate hospitals, police, metro stations", color = TextMuted)
            }
        }
        Button(
            onClick = onBack,
            colors = ButtonDefaults.buttonColors(containerColor = PrimaryPurple),
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Go Back")
        }
    }
}

// 14. Incident Reporting Screen
@Composable
fun IncidentReportingScreen(onBack: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("Report Incident", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextDark)
        OutlinedTextField(
            value = "",
            onValueChange = {},
            label = { Text("Incident details / Description") },
            modifier = Modifier.fillMaxWidth().height(150.dp),
            shape = RoundedCornerShape(16.dp)
        )
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Button(
                onClick = {},
                colors = ButtonDefaults.buttonColors(containerColor = SecondaryLavender),
                modifier = Modifier.weight(1f),
                shape = RoundedCornerShape(16.dp)
            ) {
                Text("Upload Photo", color = TextDark)
            }
            Button(
                onClick = {},
                colors = ButtonDefaults.buttonColors(containerColor = SecondaryLavender),
                modifier = Modifier.weight(1f),
                shape = RoundedCornerShape(16.dp)
            ) {
                Text("Upload Video", color = TextDark)
            }
        }
        Button(
            onClick = onBack,
            colors = ButtonDefaults.buttonColors(containerColor = PrimaryPurple),
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Submit Incident Anonymously")
        }
    }
}

// 15. Voice Assistant Screen
@Composable
fun VoiceAssistantScreen(onBack: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.SpaceBetween
    ) {
        Text("AI voice Assistant", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextDark)

        Box(
            modifier = Modifier
                .size(150.dp)
                .background(PrimaryPurple.copy(alpha = 0.1f), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Icon(Icons.Default.Mic, contentDescription = "", tint = PrimaryPurple, modifier = Modifier.size(60.dp))
        }

        Text(
            "Listening for safekeeping commands. Try saying 'Emergency Silent SOS' or 'Locate safe cafe'.",
            color = TextMuted,
            fontSize = 14.sp,
            textAlign = TextAlign.Center
        )

        Button(
            onClick = onBack,
            colors = ButtonDefaults.buttonColors(containerColor = PrimaryPurple),
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Close Assistant")
        }
    }
}

// 16. Community Safety Screen
@Composable
fun CommunityScreen() {
    val localPosts = listOf(
        "Safe Walk Circle starting: Salt Lake" to "Starts 8:00 PM • 3 group members",
        "Incident Flagged: Street lighting off near Sector V" to "Reported by anonymous user • 2 hours ago"
    )

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("Community safety", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextDark)
        LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            items(localPosts) { post ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = CardWhite)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(post.first, fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextDark)
                        Spacer(modifier = Modifier.height(4.dp))
                        Text(post.second, fontSize = 11.sp, color = TextMuted)
                    }
                }
            }
        }
    }
}

// 17. Notifications Screen
@Composable
fun NotificationsScreen() {
    val items = listOf(
        "Alert Logged: High danger zone ahead" to "Safety Intelligence • 10m ago",
        "Verify Ride prompt: Scan license plate" to "Ride Verification • 30m ago"
    )
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text("Safety Notifications", fontSize = 24.sp, fontWeight = FontWeight.Bold, color = TextDark)
        LazyColumn(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            items(items) { item ->
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    shape = RoundedCornerShape(20.dp),
                    colors = CardDefaults.cardColors(containerColor = CardWhite)
                ) {
                    Column(modifier = Modifier.padding(16.dp)) {
                        Text(item.first, fontSize = 14.sp, fontWeight = FontWeight.Bold, color = TextDark)
                        Text(item.second, fontSize = 11.sp, color = TextMuted)
                    }
                }
            }
        }
    }
}

// 18. Profile Screen
@Composable
fun ProfileScreen(onLogout: () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(WarmIvory)
            .padding(24.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .size(100.dp)
                .background(PrimaryPurple.copy(alpha = 0.2f), CircleShape),
            contentAlignment = Alignment.Center
        ) {
            Text("SG", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = PrimaryPurple)
        }
        Text("Soham Ghosh", fontSize = 22.sp, fontWeight = FontWeight.Bold, color = TextDark)
        Text("Premium User • Verified Profile", fontSize = 12.sp, color = TextMuted)

        Card(
            modifier = Modifier.fillMaxWidth(),
            shape = RoundedCornerShape(20.dp),
            colors = CardDefaults.cardColors(containerColor = CardWhite)
        ) {
            Column(modifier = Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                Text("Emergency Contacts: 3 connected", fontSize = 13.sp, color = TextDark)
                Text("Notification channels: SMS, Push Active", fontSize = 13.sp, color = TextDark)
                Text("Privacy locations: Sharing active with contacts", fontSize = 13.sp, color = TextDark)
            }
        }

        Spacer(modifier = Modifier.weight(1f))
        Button(
            onClick = onLogout,
            colors = ButtonDefaults.buttonColors(containerColor = AccentCoral),
            shape = RoundedCornerShape(24.dp),
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Log Out securely")
        }
    }
}
