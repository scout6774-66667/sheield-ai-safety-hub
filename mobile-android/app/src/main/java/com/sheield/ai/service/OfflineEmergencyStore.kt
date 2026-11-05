package com.sheield.ai.service

import android.content.Context
import android.content.Intent
import android.net.Uri
import org.json.JSONArray
import org.json.JSONObject

data class CachedEmergencyContact(
    val name: String,
    val phone: String,
    val relation: String
)

class OfflineEmergencyStore(private val context: Context) {

    private val prefs = context.getSharedPreferences("sheield_offline_prefs", Context.MODE_PRIVATE)

    fun cacheContacts(contacts: List<CachedEmergencyContact>) {
        val array = JSONArray()
        for (c in contacts) {
            val obj = JSONObject().apply {
                put("name", c.name)
                put("phone", c.phone)
                put("relation", c.relation)
            }
            array.put(obj)
        }
        prefs.edit().putString("cached_contacts_json", array.toString()).apply()
    }

    fun getCachedContacts(): List<CachedEmergencyContact> {
        val jsonStr = prefs.getString("cached_contacts_json", null) ?: return emptyList()
        val list = mutableListOf<CachedEmergencyContact>()
        try {
            val array = JSONArray(jsonStr)
            for (i in 0 until array.length()) {
                val obj = array.getJSONObject(i)
                list.add(
                    CachedEmergencyContact(
                        name = obj.getString("name"),
                        phone = obj.getString("phone"),
                        relation = obj.getString("relation")
                    )
                )
            }
        } catch (e: Exception) {
            e.printStackTrace()
        }
        return list
    }

    fun launchOfflineEmergencySms(lat: Double?, lng: Double?) {
        val contacts = getCachedContacts()
        val phoneNumbers = if (contacts.isNotEmpty()) {
            contacts.joinToString(";") { it.phone }
        } else {
            "112"
        }

        val locationText = if (lat != null && lng != null) {
            "Location: https://maps.google.com/?q=$lat,$lng"
        } else {
            "Location unavailable."
        }

        val body = "EMERGENCY SOS: I require immediate safety assistance. $locationText"

        val smsIntent = Intent(Intent.ACTION_SENDTO).apply {
            data = Uri.parse("smsto:$phoneNumbers")
            putExtra("sms_body", body)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }

        try {
            context.startActivity(smsIntent)
        } catch (e: Exception) {
            e.printStackTrace()
        }
    }
}

