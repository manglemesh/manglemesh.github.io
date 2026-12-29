/////////////////////////////////////////////////////////////////
//By Robert Hamilton
//////////////////////////////////////////////////////////////////
if (app.documents.length > 0) {
	// document
	if (app.activeDocument.selection.length > 0) {
		var sc = 1; //sign control
		var hoVal = 2;
		var veVal = 2;
		var hod = 1;
		var ved = 1;
		var bVal = 0.125;
		var lVal = 0;
		var wVal = 0;
		var hVal = 0;
		var hg = 0;
		var vg = 0;
		var a;
		var b;
		var c;
		var theSelection;
		var newSelection;
		var theArt;
		var artLayer;
		var frontLayer;
		var thePath;
		var theColor;
		var pathBleed;
		var ocVal = 5;
		var curLayerName;
		var doc = app.activeDocument;
		// Create empty dialog window
		var theDialog = new Window('dialog', 'Step & Repeat');
		theDialog.frameLocation = [800,300];
		theDialog.size = [205,250];
		//LTRB
		//theDialog.intro = theDialog.add('statictext', [20,0,310,40] );
		//theDialog.intro.text = 'Select the desired dot reduction:';

		theDialog.horizontalTag = theDialog.add('statictext', [20,15,135,35], 'Horizontal:');
		theDialog.horizontal = theDialog.add('edittext', [130,15,185,35], "2");
		theDialog.horizontal.characters = 10;

		theDialog.verticalTag = theDialog.add('statictext', [20,45,135,65], 'Vertical:');
		theDialog.vertical = theDialog.add('edittext', [130,45,185,65], "2");
		theDialog.vertical.characters = 10;

		theDialog.bleedTag = theDialog.add('statictext', [20,75,135,95], 'Bleed:');
		theDialog.bleed = theDialog.add('edittext', [130,75,185,95], "0.125");
		theDialog.bleed.characters = 10;

		theDialog.overCutTag = theDialog.add('statictext', [20,105,135,125], 'Overcut:');
		theDialog.overCut = theDialog.add('edittext', [130,105,185,125], "0.063");
		theDialog.overCut.characters = 10;

		//this would be a nightmare to deal with the cuts.
		theDialog.hgutterTag = theDialog.add('statictext', [20,135,135,155], 'Horizontal Gap:');
		theDialog.hgutter = theDialog.add('edittext', [130,135,185,155], "0");
		theDialog.hgutter.characters = 10;

		theDialog.vgutterTag = theDialog.add('statictext', [20,165,135,185], 'Vertical Gap:');
		theDialog.vgutter = theDialog.add('edittext', [130,165,185,185], "0");
		theDialog.vgutter.characters = 10;

		theDialog.cncl = theDialog.add('button', [15,205,80,235], 'Cancel');
		theDialog.btn = theDialog.add('button', [135,205,190,235], 'Run');
		
		//
		theDialog.btn.onClick = function() {startSR();}
		theDialog.show();
	} else { // No selection
		alert('Nothing is selected. \nPlease select the art to step & repeat.');
	}
} else { // No active document
	alert('No document is open. \nPlease open a document.');
}
/////////////////////////////////////////////////////////////////
function startSR() {
	bVal = theDialog.bleed.text;
	ocVal = ((theDialog.overCut.text)*72);
	hg = ((theDialog.hgutter.text)*72);
	vg = ((theDialog.vgutter.text)*72);
	hoVal = theDialog.horizontal.text;
	veVal = theDialog.vertical.text;
	if (hoVal<0) {hod = -1;}
	if (veVal<0) {ved = -1;}
	theDialog.close();
	doSR();
}
function doSR() {
	try {	
	//alert("H: " + hoVal);
	//if (app.documents.length > 0) {
		//app.executeMenuCommand("group");
		redraw();
		//alert(": " + (wVal/72));
		try {
			curLayerName = "SR Art"
			frontLayer = doc.layers[curLayerName];
			frontLayer.zOrder(ZOrderMethod.BRINGTOFRONT);
		}
		catch (e) {	
			// create new layer
			artLayer = doc.layers.add();
			artLayer.name = curLayerName;
			// set the destination to this new layer
			var destination=doc.layers[0]  
			destination.locked=false;
			destination.visible=true;
		}
		try {
			curLayerName = "Through Cut Horizontal"
			frontLayer = doc.layers[curLayerName];
			frontLayer.zOrder(ZOrderMethod.BRINGTOFRONT);
		}
		catch (e) {	
			// create new layer
			artLayer = doc.layers.add();
			artLayer.name = curLayerName;
			// set the destination to this new layer
			var destination=doc.layers[0]  
			destination.locked=false;
			destination.visible=true;
		}
		try {
			curLayerName = "Through Cut Vertical"
			frontLayer = doc.layers[curLayerName];
			frontLayer.zOrder(ZOrderMethod.BRINGTOFRONT);
		}
		catch (e) {	
			// create new layer
			artLayer = doc.layers.add();
			artLayer.name = curLayerName;
			// set the destination to this new layer
			var destination=doc.layers[0]  
			destination.locked=false;
			destination.visible=true;
		}
		theSelection = app.activeDocument.selection;
		redraw();
		try {//Consume original art.
			app.executeMenuCommand("ungroup");
			app.executeMenuCommand("ungroup");
			app.executeMenuCommand("ungroup");
		}
		catch (e) {}
		redraw();
		theSelection = app.activeDocument.selection;
		redraw();
		var targetLayer = app.activeDocument.layers["SR Art"];
		for (s = (theSelection.length - 1); s >= 0; s--) {  
			 myPath = theSelection[s];
			 myPath.move(targetLayer, ElementPlacement.PLACEATBEGINNING);
		}
		redraw();
		theSelection = app.activeDocument.selection;
		redraw();
		lVal = theSelection.length;
		wVal = (theSelection[lVal-1].width + hg);
		hVal = (theSelection[lVal-1].height + vg);
		//alert (hVal/72);
		thePath = (theSelection[lVal-1]);
		theColor = (theSelection[lVal-1].fillColor);
		pathBleed = (bVal*144);
  		//Get the bounds
        var theBounds = theSelection[lVal-1].geometricBounds; // left, top, right, bottom  
        var abx = theBounds[0]; // x 
        var aby = theBounds[1]; // y 
        var abw = theBounds[2] - abx;  // width  
        var abh = aby - theBounds[3]; // height
        //alert('Height: ' + String(abh/72));
        //alert('Bounds: ' + String(theBounds));
        
		redraw();
		if (bVal == 0) {
			theSelection[lVal-1].remove();
		}
		theSelection = app.activeDocument.selection;
		redraw();
		app.executeMenuCommand("deselectall");

		//Step & Repeat the art.
		for(var v=0; v<(veVal * ved); v++) {
			for(var h=0; h<(hoVal * hod); h++) {
				moveArt((h*wVal*hod), (-v*hVal*ved), (h+v));
			}
		}

		//Cut setup.
		var hCutLength = ((wVal*hoVal*hod) + (ocVal*2) - hg);
		var vCutLength = ((hVal*veVal*ved) + (ocVal*2) - vg);
		var lnColor = doc.swatches["[Registration]"].color;
		var ptWeight = 0.5;
		//Vertical cuts.
		doc.activeLayer = doc.layers.getByName("Through Cut Vertical");// not working
		frontLayer = doc.layers["Through Cut Vertical"];
		frontLayer.zOrder(ZOrderMethod.BRINGTOFRONT);
		redraw();
		// left, top, right, bottom
		if (hod<0){
			if (ved < 0) {
				a = theBounds[0] + (wVal * (hoVal - hod)) ; //Horizontal  position
				b = theBounds[2];
				c = (theBounds[1] + vCutLength - hVal - ocVal) + vg; //Vertical position
			} else {
				a = theBounds[0] - (hCutLength) + wVal + (ocVal * 2) - hg; //Horizontal  position
				b = theBounds[2];
				c = (theBounds[1] + vCutLength - (hVal * veVal) - ocVal) + vg; //Vertical position
			}
		} else {
			if (ved < 0) {
				a = theBounds[0]; //Horizontal  position
				b = theBounds[2];
				c = (theBounds[1] - (hVal * (veVal - ved)) + (ocVal)); //Vertical position
			} else {
				a = theBounds[0]; //Horizontal  position
				b = theBounds[2];
				c = (theBounds[1] + ocVal); //Vertical position
			}
		}
		//createLine(a, b, c, xy, dir, gap, size, lnColor, ptWeight);
		redraw();
		for(var h=0; h<=(hoVal*hod); h++) {
			if ((hg>0) && (h==hoVal*hod)) {
				createLine((a + (h*wVal) - hg), b, c, "x", (-1), 0, vCutLength, lnColor, ptWeight);
			} else {
				createLine((a + (h*wVal)), b, c, "x", (-1), 0, vCutLength, lnColor, ptWeight);			
			}
			if ((hg>0) && (h<hoVal*hod) && (h>0)) {
				createLine((a + (h*wVal) - hg), b, c, "x", (-1), 0, vCutLength, lnColor, ptWeight);
			}
		}
		//Horizontal cuts.
		doc.activeLayer = doc.layers.getByName("Through Cut Horizontal");// not working
		frontLayer = doc.layers["Through Cut Horizontal"];
		frontLayer.zOrder(ZOrderMethod.BRINGTOFRONT);
		redraw();
		// left, top, right, bottom
		if (ved<0){
			if (hod < 0) {
				a = theBounds[1] - (hVal * (veVal - ved)); //Vertical  position
				b = theBounds[2];
				c = (theBounds[0] + (wVal * (hoVal - hod)) - ocVal); //Horizontal position
			} else {
				a = theBounds[1] + (vCutLength) - hVal - (ocVal * 2) + vg ; //Vertical  position
				b = theBounds[2] ;
				c = (theBounds[0] - ocVal); //Horizontal position
			}
		} else {
			if (hod < 0) {
				a = theBounds[1]; //Vertical  position
				b = theBounds[2];
				c = (theBounds[0] + (wVal * (hoVal - hod)) - ocVal); //Horizontal position
			} else {
				a = theBounds[1]; //Vertical  position
				b = theBounds[2];
				c = (theBounds[0] - ocVal); //Horizontal position
			}
		}
		//createLine(a, b, c, xy, dir, gap, size, lnColor, ptWeight);
		redraw();
		for(var v=0; v<=(veVal*ved); v++) {
			if ((vg>0) && (v==veVal*ved)) {
				createLine((a - (v*hVal) + vg), b, c, "y", 1, 0, hCutLength, lnColor, ptWeight);
			} else {
				createLine((a - (v*hVal)), b, c, "y", 1, 0, hCutLength, lnColor, ptWeight);			
			}
			if ((vg>0) && (v<veVal*ved) && (v>0)) {
				createLine((a - (v*hVal) + vg), b, c, "y", 1, 0, hCutLength, lnColor, ptWeight);
			}
		}
/*
		//Group original art //Not Working
		app.executeMenuCommand("deselectall");
		redraw();
		origSelection.selected = true;
		redraw();
		app.executeMenuCommand("group");
*/
		redraw();
		app.executeMenuCommand("deselectall");
		redraw();
	//} else { // No active document
	//	alert('No document is open. \nPlease open a document.');
	//}
	}	
	catch (e) {	
		alert(e);
	}
}
function moveArt(x, y, b) {
	//alert ("" + pathBleed + "  -  " + b + "   -   " + ((pathBleed > 0) && (b == 0)));
		//theArt = group(doc.layers["SR Art"], theSelection, true);
		//theArt.translate(x, y);
		redraw();
	if ((pathBleed > 0) && (b == 0)) {
		//alert ("Bleed");
		theArt = group(doc.layers["SR Art"], theSelection, false);
		//theSelection.selected = true;
		redraw();
		///app.executeMenuCommand("group");///
		redraw();
		///theSelection = app.activeDocument.selection;///
		redraw();
		///theArt = theSelection;///
		redraw();
		//theSelection.remove();
		redraw();
		theArt.selected = true;
		redraw();
		//app.executeMenuCommand("group");
		redraw();
		newSelection = app.activeDocument.selection;
		redraw();
		try {
			app.executeMenuCommand("ungroup");
			app.executeMenuCommand("ungroup");
			app.executeMenuCommand("ungroup");
		}
		catch (e) {}
		redraw();
		newSelection = app.activeDocument.selection;
		redraw();
		lVal = newSelection.length;
		redraw();
		//alert(lVal);
		thePath = (newSelection[lVal-1]);
		theColor = (newSelection[lVal-1].fillColor);//Needs to be here again, don't know why.
		redraw();
		formatPath(thePath, theColor, pathBleed, true, true);
		redraw();
		app.executeMenuCommand("group");
		redraw();
		theSelection = app.activeDocument.selection;
	} else if (b == 0) {
		theArt = group(doc.layers["SR Art"], theSelection, false);
		redraw();
	} else {
		theArt = group(doc.layers["SR Art"], theSelection, true);
		theArt.translate(x, y);
		redraw();
	}
	redraw();
}
// draw a line
// a & b are the horizontal or vertical positions that change
// c is the horizontal or vertical position that doesn't change
// dir is a direction flag for placing the measurement lines (1 or -1).
function createLine(a, b, c, xy, dir, gap, size, lnColor, ptWeight) {
	var lines = new Array();
	if (xy=='x') {
		lines[0]= new Array( new Array(a, c+(gap)*dir) );
		lines[0].push ( new Array(a, c+(gap+size)*dir) );
		//lines[1]= new Array( new Array(b, c+(gap)*dir) );
		//lines[1].push( new Array(b, c+(gap+size)*dir) );
	} else {
		lines[0]= new Array( new Array( c+(gap)*dir, a) );
		lines[0].push ( new Array( c+(gap+size)*dir, a) );
		//lines[1]= new Array( new Array( c+(gap)*dir, b) );
		//lines[1].push( new Array( c+(gap+size)*dir, b) );
	}
	// draw the lines
	for (var i=0; i<lines.length; i++) {
		var p = doc.pathItems.add();
		p.setEntirePath ( lines[i] );
 		setLineStyle( p, lnColor, ptWeight);
	}
}
function setLineStyle(path, lnColor, ptWeight) {
	path.filled = false;
	path.stroked = true;
	path.strokeColor = lnColor;
	path.strokeWidth = ptWeight;
	return path;
}
function formatPath(path, color, lineWeight, filled, stroked) {
	path.filled = filled;
	path.stroked = stroked;
	path.strokeColor = color;
	path.strokeWidth = lineWeight;
	return path;
}
// group items in a layer
function group(layer, items, isDuplicate) {
	// create new group
	var gg = layer.groupItems.add();
	// add to group
	// reverse count, because items length is reduced as items are moved to new group
	for(var i=items.length-1; i>=0; i--) {
		if (items[i]!=gg) { // don't group the group itself
			if (isDuplicate) {
				newItem = items[i].duplicate (gg, ElementPlacement.PLACEATBEGINNING);
			} else {
				items[i].move( gg, ElementPlacement.PLACEATBEGINNING );
			}
		}
	}
	return gg;
}
function makePath(strokeWidth, opacity) {
    var curpath = doc.pathItems.rectangle (aby, abx, abw, abh);
    //app.activeDocument.selection.strokeWidth = 18;
    //var curpath = app.activeDocument.selection.duplicate();
    //var curpath = app.activeDocument.pathItems[0].duplicate();
	setPathStyle( curpath, false, true, color, true, false, color, strokeWidth, opacity );
}
function setPathStyle(path, filled, fillOverprint, fillColor, stroked, strokeOverprint, strokeColor, strokeWidth, opacity) {
	path.filled = filled;
	if (filled) {
		path.fillOverprint = fillOverprint;
		path.fillColor = fillColor;
	}
	path.stroked = stroked;
	if (stroked) {
		path.strokeOverprint = strokeOverprint;
		path.strokeColor = strokeColor;
		path.strokeWidth = strokeWidth;
	}
	path.opacity = opacity;
	return path;
}
//*/
