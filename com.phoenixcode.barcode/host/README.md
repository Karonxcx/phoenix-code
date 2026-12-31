# Illustrator Host Integration

This directory contains the ExtendScript code executed inside Adobe Illustrator. It handles document insertion, vector path creation, fills, colors and print attributes.

White QR finder knockouts must never receive overprint. The v1.2.2 host logic explicitly disables overprint for pure-white fills to preserve QR finder readability.
